import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { useRef, useState, type ComponentProps } from 'react';
import { LinearGradient } from 'expo-linear-gradient';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type ScrollView as ScrollViewType,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  ManagementScreenTransition,
  ScreenContainer,
  colors,
  controls,
  radii,
  spacing,
  typography,
} from '../../shared/ui';
import {
  deleteStoredTemplate,
  getAllStoredTemplates,
  initializeTemplateStorage,
  upsertStoredTemplate,
} from '../storage';
import { TemplateEditor } from './TemplateEditor';
import { TemplateManagementList } from './TemplateManagementList';
import type { TemplateEditorDraft } from './templateEditorState';
import {
  getTemplateEditorFocusScrollY,
  type TemplateEditorFocusField,
} from './templateEditorFocusScroll';
import type { TemplateActionOutcome, TemplateManagementStorage } from './templateManagementStore';
import type { PromptTemplate } from './templateTypes';
import { useTemplateManagementStore } from './useTemplateManagementStore';

type TemplateEditorState =
  | { mode: 'create' }
  | { mode: 'edit'; template: PromptTemplate };

type TemplatesScreenProps = {
  contentContainerStyle: ComponentProps<typeof ScrollView>['contentContainerStyle'];
  onOpenSettings: () => void;
};

// Stands in for the id of a template that does not exist yet while its create is pending.
const NEW_TEMPLATE_WRITE_ID = 'new-template';

const templateStorage: TemplateManagementStorage = {
  initialize: initializeTemplateStorage,
  getAll: getAllStoredTemplates,
  upsert: upsertStoredTemplate,
  delete: deleteStoredTemplate,
};

export function TemplatesScreen({
  contentContainerStyle,
  onOpenSettings,
}: TemplatesScreenProps) {
  const templateEditorScrollViewRef = useRef<ScrollViewType | null>(null);
  const safeAreaInsets = useSafeAreaInsets();
  const templateManagement = useTemplateManagementStore(templateStorage);
  const storedTemplatesState = templateManagement.state.storedTemplates;
  const [updatingTemplateId, setUpdatingTemplateId] = useState<string | null>(null);
  const [templateStorageStatus, setTemplateStorageStatus] =
    useState<TemplateActionOutcome | null>(null);
  const [templateEditorState, setTemplateEditorState] =
    useState<TemplateEditorState | null>(null);
  const [templateEditorError, setTemplateEditorError] = useState<string | null>(null);
  const [pendingDeleteTemplateId, setPendingDeleteTemplateId] = useState<string | null>(null);

  function clearTemplateInteractionState() {
    setTemplateEditorState(null);
    setTemplateEditorError(null);
    setPendingDeleteTemplateId(null);
  }

  // One write at a time: runs a store action, then shows its outcome. A null outcome means
  // the store ignored the call, so there is nothing to show.
  async function runTemplateAction(
    writingId: string,
    action: () => Promise<TemplateActionOutcome | null>,
  ): Promise<TemplateActionOutcome | null> {
    if (updatingTemplateId) {
      return null;
    }

    setUpdatingTemplateId(writingId);
    setTemplateEditorError(null);
    setTemplateStorageStatus(null);

    try {
      const outcome = await action();

      setTemplateStorageStatus(outcome);

      return outcome;
    } finally {
      setUpdatingTemplateId(null);
    }
  }

  function handleTogglePopupEnabled(template: PromptTemplate) {
    return runTemplateAction(template.id, () =>
      templateManagement.togglePopupVisibility(template),
    );
  }

  async function handleSaveTemplateEditorDraft(draft: TemplateEditorDraft) {
    if (!templateEditorState) {
      return;
    }

    setPendingDeleteTemplateId(null);

    const outcome = await runTemplateAction(
      templateEditorState.mode === 'edit' ? templateEditorState.template.id : NEW_TEMPLATE_WRITE_ID,
      () =>
        templateEditorState.mode === 'create'
          ? templateManagement.createTemplate(draft)
          : templateManagement.updateTemplate(templateEditorState.template, draft),
    );

    if (outcome?.status === 'failed') {
      // A failed save is reported by the editor, not the status line.
      setTemplateStorageStatus(null);
      setTemplateEditorError(outcome.message);
    } else if (outcome) {
      setTemplateEditorState(null);
    }
  }

  async function handleDuplicateTemplate(template: PromptTemplate) {
    setPendingDeleteTemplateId(null);

    const outcome = await runTemplateAction(template.id, () =>
      templateManagement.duplicateTemplate(template),
    );

    if (outcome && outcome.status !== 'failed') {
      setTemplateEditorState(null);
    }
  }

  async function handleConfirmDeleteTemplate(template: PromptTemplate) {
    if (pendingDeleteTemplateId !== template.id) {
      return;
    }

    const outcome = await runTemplateAction(template.id, () =>
      templateManagement.deleteTemplate(template),
    );

    if (outcome && outcome.status !== 'failed') {
      setPendingDeleteTemplateId(null);
      setTemplateEditorState((currentState) =>
        currentState?.mode === 'edit' && currentState.template.id === template.id
          ? null
          : currentState,
      );
    }
  }

  function handleFocusTemplateEditorField(field: TemplateEditorFocusField) {
    templateEditorScrollViewRef.current?.scrollTo({
      animated: true,
      y: getTemplateEditorFocusScrollY(field),
    });
  }

  function renderTemplateStorageStatus() {
    if (!templateStorageStatus) {
      return null;
    }

    return (
      <Text
        style={[
          styles.statusText,
          templateStorageStatus.status === 'saved' ? styles.statusTextSuccess : styles.statusTextFailure,
        ]}
      >
        {templateStorageStatus.message}
      </Text>
    );
  }

  function renderTemplateEditorScreen(editorState: TemplateEditorState) {
    const isEditingTemplate = editorState.mode === 'edit';
    const template = isEditingTemplate ? editorState.template : undefined;
    const editorKey = template ? `edit-${template.id}` : 'create';
    return (
      <ScreenContainer style={styles.editorScreen} testID="template-editor-screen">
        <LinearGradient
          colors={[colors.gradientStart, colors.gradientEnd]}
          end={{ x: 1, y: 1 }}
          start={{ x: 0, y: 0 }}
          style={styles.homeGradient}
        />
        <ScrollView
          contentContainerStyle={contentContainerStyle}
          keyboardShouldPersistTaps="handled"
          ref={templateEditorScrollViewRef}
        >
          <TemplateEditor
            isDeleteConfirmationVisible={
              template !== undefined && pendingDeleteTemplateId === template.id
            }
            isSaving={updatingTemplateId !== null}
            key={editorKey}
            mode={editorState.mode}
            onCancel={() => {
              setTemplateEditorState(null);
              setTemplateEditorError(null);
            }}
            onFocusField={handleFocusTemplateEditorField}
            onCancelDelete={() => {
              setPendingDeleteTemplateId(null);
            }}
            onConfirmDelete={
              template
                ? () => {
                    void handleConfirmDeleteTemplate(template);
                  }
                : undefined
            }
            onDuplicate={
              template
                ? () => {
                    void handleDuplicateTemplate(template);
                  }
                : undefined
            }
            onRequestDelete={
              template
                ? () => {
                    setPendingDeleteTemplateId(template.id);
                    setTemplateStorageStatus(null);
                  }
                : undefined
            }
            onSave={(draft) => {
              void handleSaveTemplateEditorDraft(draft);
            }}
            saveError={templateEditorError}
            template={template}
          />
          {renderTemplateStorageStatus()}
        </ScrollView>
      </ScreenContainer>
    );
  }

  if (storedTemplatesState.status === 'success' && templateEditorState) {
    return (
      <ManagementScreenTransition direction="forward" screenKey={`editor-${templateEditorState.mode}`}>
        {renderTemplateEditorScreen(templateEditorState)}
      </ManagementScreenTransition>
    );
  }

  return (
    <ManagementScreenTransition direction="back" screenKey="templates-home">
      <ScreenContainer style={styles.homeScreen}>
        <LinearGradient
          colors={[colors.gradientStart, colors.gradientEnd]}
          end={{ x: 1, y: 1 }}
          start={{ x: 0, y: 0 }}
          style={styles.homeGradient}
        />
        <ScrollView contentContainerStyle={contentContainerStyle} keyboardShouldPersistTaps="handled">
          {storedTemplatesState.status === 'loading' ? (
            <View style={styles.emptyBox}>
              <Text style={styles.emptyTitle}>Loading template management</Text>
              <Text style={styles.emptyText}>Opening local templates for this device…</Text>
            </View>
          ) : null}
          {storedTemplatesState.status === 'failure' ? (
            <View style={styles.errorBox}>
              <Text style={styles.emptyTitle}>Template management is unavailable</Text>
              <Text style={styles.emptyText}>
                Local templates could not be opened. Nothing was sent off device. {storedTemplatesState.message}
              </Text>
              <Pressable
                accessibilityRole="button"
                onPress={() => {
                  void templateManagement.load();
                }}
                style={({ pressed }) => [
                  styles.retryButton,
                  pressed ? styles.buttonPressed : null,
                ]}
                testID="template-storage-retry-button"
              >
                <Text style={styles.buttonText}>Retry local template storage</Text>
              </Pressable>
            </View>
          ) : null}
          {storedTemplatesState.status === 'failure' ? renderTemplateStorageStatus() : null}
          {storedTemplatesState.status === 'success' ? (
            <>
              <TemplateManagementList
                onEditTemplate={(template) => {
                  clearTemplateInteractionState();
                  setTemplateEditorState({ mode: 'edit', template });
                }}
                onOpenSettings={onOpenSettings}
                onTogglePopupEnabled={(template) => {
                  void handleTogglePopupEnabled(template);
                }}
                templates={storedTemplatesState.templates}
                updatingTemplateId={updatingTemplateId}
              />
              {renderTemplateStorageStatus()}
            </>
          ) : null}
        </ScrollView>
        {storedTemplatesState.status === 'success' ? (
          <Pressable
            accessibilityLabel="Add new template"
            accessibilityRole="button"
            disabled={updatingTemplateId !== null}
            onPress={() => {
              clearTemplateInteractionState();
              setTemplateEditorState({ mode: 'create' });
            }}
            style={({ pressed }) => [
              styles.fixedCreateButton,
              { bottom: 20 + safeAreaInsets.bottom },
              updatingTemplateId !== null ? styles.disabled : null,
              pressed ? styles.fixedCreateButtonPressed : null,
            ]}
            testID="template-management-create-button"
          >
            <MaterialIcons color={colors.onPrimary} name="add" size={32} />
          </Pressable>
        ) : null}
      </ScreenContainer>
    </ManagementScreenTransition>
  );
}

const styles = StyleSheet.create({
  editorScreen: {
    backgroundColor: colors.background,
  },
  homeScreen: {
    backgroundColor: colors.background,
    overflow: 'hidden',
  },
  homeGradient: {
    bottom: 0,
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
  },
  retryButton: {
    alignSelf: 'flex-start',
    marginTop: spacing.md,
    borderRadius: radii.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    backgroundColor: colors.primary,
  },
  buttonPressed: {
    opacity: 0.8,
  },
  fixedCreateButton: {
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderRadius: radii.fab,
    height: controls.fabSize,
    justifyContent: 'center',
    position: 'absolute',
    right: spacing.screenPadding,
    shadowColor: colors.primary,
    shadowOffset: { height: 8, width: 0 },
    shadowOpacity: 0.32,
    shadowRadius: 22,
    width: controls.fabSize,
  },
  fixedCreateButtonPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.96 }],
  },
  disabled: {
    opacity: 0.55,
  },
  buttonText: {
    color: colors.onPrimary,
    fontSize: typography.bodySm,
    fontWeight: '700',
  },
  statusText: {
    marginTop: 10,
    color: colors.textMuted,
    fontSize: typography.bodySm,
    lineHeight: typography.bodySmLineHeight,
  },

  statusTextSuccess: {
    color: colors.success,
  },
  statusTextFailure: {
    color: colors.danger,
  },
  emptyBox: {
    borderWidth: 1,
    borderColor: colors.glassBorder,
    borderRadius: radii.md,
    padding: 18,
    backgroundColor: colors.glassCard,
  },

  errorBox: {
    borderWidth: 1,
    borderColor: colors.dangerBorder,
    borderRadius: radii.md,
    padding: 18,
    backgroundColor: colors.dangerSurface,
  },
  emptyTitle: {
    marginBottom: 8,
    color: colors.text,
    fontSize: typography.panelTitle,
    fontWeight: '700',
  },
  emptyText: {
    color: colors.textMuted,
    fontSize: typography.bodySm,
    lineHeight: typography.bodySmLineHeight,
  },
});
