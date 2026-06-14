import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { useEffect, useRef, useState, type ComponentProps } from 'react';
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
  AppHeader,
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
  resetDefaultStoredTemplates,
  upsertStoredTemplate,
} from '../storage';
import { TemplateEditor } from './TemplateEditor';
import { TemplateManagementList } from './TemplateManagementList';
import { duplicatePromptTemplate } from './templateDuplicateActions';
import {
  createPromptTemplateFromDraft,
  updatePromptTemplateFromDraft,
  type TemplateEditorDraft,
} from './templateEditorState';
import {
  getTemplateEditorFocusScrollY,
  type TemplateEditorFocusField,
} from './templateEditorFocusScroll';
import {
  getTemplateManagementErrorMessage,
  loadStoredTemplatesState,
  type StoredTemplatesState,
} from './templateManagementController';
import { updateTemplatePopupEnabledState } from './templateStateUpdates';
import type { PromptTemplate } from './templateTypes';

type TemplateEditorState =
  | { mode: 'create' }
  | { mode: 'edit'; template: PromptTemplate };

type TemplatesScreenProps = {
  contentContainerStyle: ComponentProps<typeof ScrollView>['contentContainerStyle'];
  onOpenSettings: () => void;
  reloadToken?: number;
  externalStatusMessage?: string | null;
};

const templateStorage = {
  initializeTemplateStorage,
  getAllStoredTemplates,
};

const RESET_DEFAULT_TEMPLATES_UPDATING_ID = 'reset-default-templates';
const RESET_DEFAULT_TEMPLATES_PROMPT_MESSAGE =
  'Tap Confirm reset to restore bundled defaults. Custom templates will be kept.';
const RESET_DEFAULT_TEMPLATES_CANCEL_MESSAGE = 'Reset default templates canceled.';
const RESET_DEFAULT_TEMPLATES_SUCCESS_MESSAGE =
  'Bundled default templates restored locally. Custom templates were kept.';

export function TemplatesScreen({
  contentContainerStyle,
  onOpenSettings,
  reloadToken = 0,
  externalStatusMessage = null,
}: TemplatesScreenProps) {
  const templateEditorScrollViewRef = useRef<ScrollViewType | null>(null);
  const safeAreaInsets = useSafeAreaInsets();
  const [storedTemplatesState, setStoredTemplatesState] =
    useState<StoredTemplatesState>({ status: 'loading' });
  const [updatingTemplateId, setUpdatingTemplateId] = useState<string | null>(null);
  const [templateStorageStatus, setTemplateStorageStatus] = useState<string | null>(
    externalStatusMessage,
  );
  const [templateEditorState, setTemplateEditorState] =
    useState<TemplateEditorState | null>(null);
  const [templateEditorError, setTemplateEditorError] = useState<string | null>(null);
  const [pendingDeleteTemplateId, setPendingDeleteTemplateId] = useState<string | null>(null);
  const [isResetDefaultTemplatesPending, setIsResetDefaultTemplatesPending] = useState(false);

  useEffect(() => {
    let isMounted = true;

    async function loadTemplates() {
      const nextState = await loadStoredTemplatesState(templateStorage);

      if (isMounted) {
        setStoredTemplatesState(nextState);
      }
    }

    void Promise.resolve().then(() => {
      if (!isMounted) {
        return;
      }

      setStoredTemplatesState({ status: 'loading' });
      setUpdatingTemplateId(null);
      clearTemplateInteractionState();
      setTemplateStorageStatus(externalStatusMessage);
      void loadTemplates();
    });

    return () => {
      isMounted = false;
    };
  }, [externalStatusMessage, reloadToken]);

  async function refreshStoredTemplates(): Promise<StoredTemplatesState> {
    const nextState = await loadStoredTemplatesState(templateStorage);
    setStoredTemplatesState(nextState);
    return nextState;
  }

  function clearTemplateInteractionState() {
    setTemplateEditorState(null);
    setTemplateEditorError(null);
    setPendingDeleteTemplateId(null);
    setIsResetDefaultTemplatesPending(false);
  }

  async function handleTogglePopupEnabled(template: PromptTemplate) {
    if (updatingTemplateId) {
      return;
    }

    const updatedTemplate = updateTemplatePopupEnabledState(
      template,
      !template.isEnabledInPopup,
      new Date().toISOString(),
    );

    await persistTemplateUpdate(
      updatedTemplate,
      getPopupVisibilityStatusMessage(updatedTemplate),
    );
  }

  async function handleSaveTemplateEditorDraft(draft: TemplateEditorDraft) {
    if (updatingTemplateId || storedTemplatesState.status !== 'success' || !templateEditorState) {
      return;
    }

    const timestamp = new Date().toISOString();
    const updatedTemplate =
      templateEditorState.mode === 'create'
        ? createPromptTemplateFromDraft(
            draft,
            storedTemplatesState.templates,
            timestamp,
          )
        : updatePromptTemplateFromDraft(
            templateEditorState.template,
            draft,
            timestamp,
          );

    setUpdatingTemplateId(updatedTemplate.id);
    setPendingDeleteTemplateId(null);
    setTemplateEditorError(null);
    setTemplateStorageStatus(null);

    try {
      await upsertStoredTemplate(updatedTemplate);
      const refreshedState = await refreshStoredTemplates();

      if (refreshedState.status === 'success') {
        setTemplateEditorState(null);
        setTemplateStorageStatus(`${updatedTemplate.title} template saved locally.`);
      }
    } catch (error) {
      setTemplateEditorError(`Could not save template. ${getTemplateManagementErrorMessage(error)}`);
      await refreshStoredTemplates();
    } finally {
      setUpdatingTemplateId(null);
    }
  }

  async function handleDuplicateTemplate(template: PromptTemplate) {
    if (updatingTemplateId || storedTemplatesState.status !== 'success') {
      return;
    }

    const duplicatedTemplate = duplicatePromptTemplate(
      template,
      storedTemplatesState.templates,
      new Date().toISOString(),
    );

    setUpdatingTemplateId(duplicatedTemplate.id);
    setPendingDeleteTemplateId(null);
    setTemplateEditorError(null);
    setTemplateStorageStatus(null);

    try {
      await upsertStoredTemplate(duplicatedTemplate);
      const refreshedState = await refreshStoredTemplates();

      if (refreshedState.status === 'success') {
        setTemplateEditorState(null);
        setTemplateStorageStatus(`${duplicatedTemplate.title} duplicated locally.`);
      }
    } catch (error) {
      await refreshStoredTemplates();
      setTemplateStorageStatus(`Could not duplicate template. ${getTemplateManagementErrorMessage(error)}`);
    } finally {
      setUpdatingTemplateId(null);
    }
  }

  async function handleConfirmDeleteTemplate(template: PromptTemplate) {
    if (updatingTemplateId || pendingDeleteTemplateId !== template.id) {
      return;
    }

    setUpdatingTemplateId(template.id);
    setTemplateEditorError(null);
    setTemplateStorageStatus(null);

    try {
      await deleteStoredTemplate(template.id);
      const refreshedState = await refreshStoredTemplates();

      if (refreshedState.status === 'success') {
        setPendingDeleteTemplateId(null);
        setTemplateEditorState((currentState) =>
          currentState?.mode === 'edit' && currentState.template.id === template.id
            ? null
            : currentState,
        );
        setTemplateStorageStatus(`${template.title} template deleted locally.`);
      }
    } catch (error) {
      await refreshStoredTemplates();
      setTemplateStorageStatus(`Could not delete template. ${getTemplateManagementErrorMessage(error)}`);
    } finally {
      setUpdatingTemplateId(null);
    }
  }

  function handleRequestResetDefaultTemplates() {
    if (updatingTemplateId) {
      return;
    }

    clearTemplateInteractionState();
    setIsResetDefaultTemplatesPending(true);
    setTemplateStorageStatus(RESET_DEFAULT_TEMPLATES_PROMPT_MESSAGE);
  }

  function handleCancelResetDefaultTemplates() {
    if (updatingTemplateId) {
      return;
    }

    setIsResetDefaultTemplatesPending(false);
    setTemplateStorageStatus(RESET_DEFAULT_TEMPLATES_CANCEL_MESSAGE);
  }

  async function handleConfirmResetDefaultTemplates() {
    if (updatingTemplateId || !isResetDefaultTemplatesPending) {
      return;
    }

    setUpdatingTemplateId(RESET_DEFAULT_TEMPLATES_UPDATING_ID);
    setTemplateStorageStatus(null);

    try {
      await resetDefaultStoredTemplates();
      const refreshedState = await refreshStoredTemplates();

      if (refreshedState.status === 'success') {
        setIsResetDefaultTemplatesPending(false);
        setTemplateStorageStatus(RESET_DEFAULT_TEMPLATES_SUCCESS_MESSAGE);
      }
    } catch (error) {
      setTemplateStorageStatus(`Could not reset default templates. ${getTemplateManagementErrorMessage(error)}`);
    } finally {
      setUpdatingTemplateId(null);
    }
  }

  async function persistTemplateUpdate(updatedTemplate: PromptTemplate, successMessage: string) {
    setUpdatingTemplateId(updatedTemplate.id);
    setTemplateStorageStatus(null);

    if (storedTemplatesState.status === 'success') {
      setStoredTemplatesState({
        status: 'success',
        templates: storedTemplatesState.templates.map((template) =>
          template.id === updatedTemplate.id ? updatedTemplate : template,
        ),
      });
    }

    try {
      await upsertStoredTemplate(updatedTemplate);
      const refreshedState = await refreshStoredTemplates();

      if (refreshedState.status === 'success') {
        setTemplateStorageStatus(successMessage);
      }
    } catch (error) {
      const message = getTemplateManagementErrorMessage(error);
      await refreshStoredTemplates();
      setTemplateStorageStatus(`Could not save template setting. ${message}`);
    } finally {
      setUpdatingTemplateId(null);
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
      <Text style={getTemplateStorageStatusTextStyle(templateStorageStatus)}>
        {templateStorageStatus}
      </Text>
    );
  }

  function renderTemplateEditorScreen(editorState: TemplateEditorState) {
    const isEditingTemplate = editorState.mode === 'edit';
    const template = isEditingTemplate ? editorState.template : undefined;
    const editorKey = template ? `edit-${template.id}` : 'create';
    const editorTitle = isEditingTemplate ? 'Edit template' : 'Create template';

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
          <AppHeader
            eyebrow="Template editor"
            subtitle="Manage the title, prompt body, and selected-text popup visibility."
            title={editorTitle}
          />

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
                  setStoredTemplatesState({ status: 'loading' });
                  void refreshStoredTemplates();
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
          {storedTemplatesState.status === 'success' ? (
            <>
              <TemplateManagementList
                onCancelResetDefaultTemplates={handleCancelResetDefaultTemplates}
                onConfirmResetDefaultTemplates={() => {
                  void handleConfirmResetDefaultTemplates();
                }}
                onEditTemplate={(template) => {
                  clearTemplateInteractionState();
                  setTemplateEditorState({ mode: 'edit', template });
                }}
                onOpenSettings={onOpenSettings}
                onRequestResetDefaultTemplates={handleRequestResetDefaultTemplates}
                onTogglePopupEnabled={(template) => {
                  void handleTogglePopupEnabled(template);
                }}
                resetDefaultTemplatesPending={isResetDefaultTemplatesPending}
                templates={storedTemplatesState.templates}
                updatingTemplateId={updatingTemplateId}
              />
              {templateStorageStatus ? (
                <Text style={getTemplateStorageStatusTextStyle(templateStorageStatus)}>
                  {templateStorageStatus}
                </Text>
              ) : null}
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

function getPopupVisibilityStatusMessage(template: PromptTemplate) {
  if (template.isEnabledInPopup) {
    return `${template.title} will appear in the native popup.`;
  }

  return `${template.title} is hidden from the native popup.`;
}

function getTemplateStorageStatusTextStyle(message: string) {
  if (message.startsWith('Could not')) {
    return [styles.statusText, styles.statusTextFailure];
  }

  return [styles.statusText, styles.statusTextSuccess];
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
