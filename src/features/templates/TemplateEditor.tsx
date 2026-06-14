import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { Button, colors, opacity, radii, spacing, typography } from '../../shared/ui';
import {
  createEmptyTemplateDraft,
  draftFromTemplate,
  validateTemplateEditorDraft,
  type TemplateEditorDraft,
} from './templateEditorState';
import type { TemplateEditorFocusField } from './templateEditorFocusScroll';
import { SELECTION_VARIABLE } from './templateInterpolation';
import type { PromptTemplate } from './templateTypes';

type TemplateEditorProps = {
  mode: 'create' | 'edit';
  template?: PromptTemplate;
  isDeleteConfirmationVisible?: boolean;
  isSaving?: boolean;
  saveError?: string | null;
  onCancel: () => void;
  onFocusField?: (field: TemplateEditorFocusField) => void;
  onCancelDelete?: () => void;
  onConfirmDelete?: () => void;
  onDuplicate?: () => void;
  onRequestDelete?: () => void;
  onSave: (draft: TemplateEditorDraft) => void;
};

export function TemplateEditor({
  mode,
  template,
  isDeleteConfirmationVisible = false,
  isSaving = false,
  saveError = null,
  onCancel,
  onCancelDelete,
  onFocusField,
  onConfirmDelete,
  onDuplicate,
  onRequestDelete,
  onSave,
}: TemplateEditorProps) {
  const [draft, setDraft] = useState<TemplateEditorDraft>(() =>
    template ? draftFromTemplate(template) : createEmptyTemplateDraft(),
  );
  const [hasAttemptedSave, setHasAttemptedSave] = useState(false);
  const [isActionsMenuOpen, setIsActionsMenuOpen] = useState(false);

  const validation = validateTemplateEditorDraft(draft);
  const hasBlockingError = validation.titleError !== null || validation.bodyError !== null;
  const shouldShowTitleError = hasAttemptedSave && validation.titleError !== null;
  const shouldShowBodyError = hasAttemptedSave && validation.bodyError !== null;
  const shouldShowMissingSelectionWarning =
    validation.missingSelectionWarning !== null && (hasAttemptedSave || draft.body.trim().length > 0);
  const isEditMode = mode === 'edit';

  function handleSavePress() {
    setHasAttemptedSave(true);

    if (!hasBlockingError) {
      onSave(draft);
    }
  }

  function handleInsertSelectionVariable() {
    setDraft((currentDraft) => {
      const separator = currentDraft.body.trim().length > 0 ? '\n\n' : '';
      return { ...currentDraft, body: `${currentDraft.body}${separator}${SELECTION_VARIABLE}` };
    });
  }

  function handleDuplicatePress() {
    setIsActionsMenuOpen(false);
    onDuplicate?.();
  }

  function handleDeletePress() {
    setIsActionsMenuOpen(false);
    onRequestDelete?.();
  }

  return (
    <View style={styles.container} testID="template-editor-root">
      <View style={styles.topBar}>
        <Pressable
          accessibilityLabel="Cancel template editing"
          accessibilityRole="button"
          disabled={isSaving}
          onPress={onCancel}
          style={({ pressed }) => [
            styles.backButton,
            isSaving ? styles.disabled : null,
            pressed ? styles.pressed : null,
          ]}
          testID="template-editor-cancel-button"
        >
          <MaterialIcons color={colors.text} name="arrow-back" size={24} />
        </Pressable>
        <Text style={styles.screenTitle}>{isEditMode ? 'Edit template' : 'New template'}</Text>
        <View style={styles.headerActions}>
          {isEditMode ? (
            <View>
              <Pressable
                accessibilityLabel="Open template actions"
                accessibilityRole="button"
                disabled={isSaving}
                onPress={() => {
                  setIsActionsMenuOpen((isOpen) => !isOpen);
                }}
                style={({ pressed }) => [
                  styles.iconButton,
                  isSaving ? styles.disabled : null,
                  pressed ? styles.pressed : null,
                ]}
                testID="template-editor-actions-menu-button"
              >
                <MaterialIcons color={colors.text} name="more-vert" size={24} />
              </Pressable>
              {isActionsMenuOpen ? (
                <View style={styles.actionsMenu} testID="template-editor-actions-menu">
                  <Pressable
                    accessibilityRole="button"
                    disabled={isSaving}
                    onPress={handleDuplicatePress}
                    style={({ pressed }) => [styles.actionsMenuItem, pressed ? styles.pressed : null]}
                    testID="template-management-duplicate-button"
                  >
                    <Text style={styles.actionsMenuItemText}>Duplicate</Text>
                  </Pressable>
                  <Pressable
                    accessibilityRole="button"
                    disabled={isSaving}
                    onPress={handleDeletePress}
                    style={({ pressed }) => [styles.actionsMenuItem, pressed ? styles.pressed : null]}
                    testID="template-management-delete-button"
                  >
                    <Text style={[styles.actionsMenuItemText, styles.actionsMenuItemDangerText]}>Delete</Text>
                  </Pressable>
                </View>
              ) : null}
            </View>
          ) : null}
          <Pressable
            accessibilityRole="button"
            disabled={isSaving}
            onPress={handleSavePress}
            style={({ pressed }) => [
              styles.saveButton,
              isSaving ? styles.disabled : null,
              pressed ? styles.pressed : null,
            ]}
            testID="template-editor-save-button"
          >
            <Text style={styles.saveButtonText}>{isSaving ? 'Saving…' : 'Save'}</Text>
          </Pressable>
        </View>
      </View>

      <View style={styles.formStack}>
        <View style={styles.fieldGroup}>
          <Text style={styles.label}>Template title</Text>
          <TextInput
            accessibilityLabel="Template title"
            autoCapitalize="sentences"
            testID="template-editor-title-input"
            onChangeText={(title) => {
              setDraft((currentDraft) => ({ ...currentDraft, title }));
            }}
            onFocus={() => {
              onFocusField?.('title');
            }}
            placeholder="Template Name"
            placeholderTextColor={colors.textSubtle}
            style={[styles.textInput, shouldShowTitleError ? styles.inputError : null]}
            value={draft.title}
          />
          {shouldShowTitleError ? <Text style={styles.errorText}>{validation.titleError}</Text> : null}
        </View>

        <View style={[styles.editorPanel, shouldShowBodyError ? styles.inputError : null]}>
          <View style={styles.editorHeader}>
            <Text style={styles.label}>Prompt Body</Text>
            <Pressable
              accessibilityRole="button"
              onPress={handleInsertSelectionVariable}
              style={({ pressed }) => [styles.insertTokenButton, pressed ? styles.pressed : null]}
            >
              <MaterialIcons color={colors.text} name="add" size={18} />
              <Text style={styles.insertTokenText}>Insert Token</Text>
            </Pressable>
          </View>
          <TextInput
            accessibilityLabel="Template body"
            multiline
            testID="template-editor-body-input"
            onChangeText={(body) => {
              setDraft((currentDraft) => ({ ...currentDraft, body }));
            }}
            onFocus={() => {
              onFocusField?.('body');
            }}
            placeholder={`Explain the selected text clearly.\n\nSelected text:\n${SELECTION_VARIABLE}`}
            placeholderTextColor={colors.textSubtle}
            scrollEnabled
            style={styles.bodyInput}
            textAlignVertical="top"
            value={draft.body}
          />
          <View style={styles.editorHelperRow}>
            <MaterialIcons color={colors.textSubtle} name="info-outline" size={20} />
            <Text style={styles.editorHelperText}>
              {SELECTION_VARIABLE} represents the text you highlight before triggering this action. You can place it anywhere in your prompt.
            </Text>
          </View>
        </View>
        {shouldShowBodyError ? <Text style={styles.errorText}>{validation.bodyError}</Text> : null}
        {shouldShowMissingSelectionWarning ? (
          <Text style={styles.warningText} testID="template-editor-selection-warning">
            {validation.missingSelectionWarning}
          </Text>
        ) : null}
      </View>

      {saveError ? <Text style={styles.errorText}>{saveError}</Text> : null}

      {isEditMode && isDeleteConfirmationVisible ? (
        <View style={styles.deleteConfirmation} testID="template-management-delete-confirmation">
          <Text style={styles.confirmationTitle}>Delete this template?</Text>
          <Text style={styles.helperText}>This removes only the local template. Selected text stays unchanged.</Text>
          <View style={styles.actionsRow}>
            <Button
              disabled={isSaving}
              label="Cancel delete"
              onPress={onCancelDelete}
              testID="template-management-cancel-delete-button"
              tone="secondary"
            />
            <Button
              disabled={isSaving}
              label="Confirm delete"
              onPress={onConfirmDelete}
              testID="template-management-confirm-delete-button"
              tone="danger"
            />
          </View>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.xxl,
  },
  topBar: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.sm,
    justifyContent: 'space-between',
  },
  backButton: {
    alignItems: 'center',
    borderRadius: radii.lg,
    height: 48,
    justifyContent: 'center',
    width: 48,
  },
  screenTitle: {
    color: colors.text,
    flex: 1,
    fontSize: typography.panelTitle,
    fontWeight: '900',
  },
  headerActions: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.sm,
  },
  iconButton: {
    alignItems: 'center',
    borderRadius: radii.lg,
    height: 48,
    justifyContent: 'center',
    width: 48,
  },
  actionsMenu: {
    backgroundColor: colors.glassInput,
    borderColor: colors.glassBorder,
    borderRadius: radii.md,
    borderWidth: 1,
    minWidth: 148,
    padding: spacing.xs,
    position: 'absolute',
    right: 0,
    top: 54,
    zIndex: 4,
  },
  actionsMenuItem: {
    borderRadius: radii.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  actionsMenuItemText: {
    color: colors.text,
    fontSize: typography.bodySm,
    fontWeight: '800',
  },
  actionsMenuItemDangerText: {
    color: colors.dangerBorder,
  },
  saveButton: {
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderRadius: radii.lg,
    justifyContent: 'center',
    minHeight: 48,
    paddingHorizontal: spacing.xl,
    shadowColor: colors.primary,
    shadowOffset: { height: 8, width: 0 },
    shadowOpacity: 0.2,
    shadowRadius: 30,
  },
  saveButtonText: {
    color: colors.text,
    fontSize: typography.panelTitle,
    fontWeight: '900',
  },
  disabled: {
    opacity: opacity.disabled,
  },
  pressed: {
    opacity: opacity.pressed,
  },
  helperText: {
    color: colors.textMuted,
    fontSize: typography.bodyMd,
    lineHeight: typography.bodyMdLineHeight,
  },
  formStack: {
    gap: spacing.lg,
  },
  fieldGroup: {
    gap: spacing.sm,
  },
  label: {
    color: colors.textSubtle,
    fontSize: typography.labelCaps,
    fontWeight: '900',
    letterSpacing: 2.4,
    textTransform: 'uppercase',
  },
  textInput: {
    backgroundColor: colors.glassInput,
    borderColor: colors.glassBorder,
    borderRadius: radii.lg,
    borderWidth: 1,
    color: colors.text,
    fontSize: typography.cardTitle,
    fontWeight: '800',
    lineHeight: typography.cardTitleLineHeight,
    paddingHorizontal: spacing.xxl,
    paddingVertical: spacing.xl,
  },

  editorPanel: {
    backgroundColor: colors.glassInput,
    borderColor: colors.glassBorder,
    borderRadius: radii.lg,
    borderWidth: 1,
    gap: spacing.xl,
    minHeight: 400,
    padding: spacing.xxl,
    shadowColor: '#000000',
    shadowOffset: { height: 14, width: 0 },
    shadowOpacity: 0.18,
    shadowRadius: 28,
  },
  editorHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.md,
    justifyContent: 'space-between',
  },
  insertTokenButton: {
    alignItems: 'center',
    backgroundColor: colors.glassCard,
    borderColor: colors.glassBorder,
    borderRadius: radii.md,
    borderWidth: 1,
    flexDirection: 'row',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  insertTokenText: {
    color: colors.text,
    fontSize: typography.bodySm,
    fontWeight: '800',
  },
  bodyInput: {
    color: colors.text,
    flexGrow: 1,
    fontSize: 18,
    lineHeight: 28,
    minHeight: 250,
    padding: 0,
  },
  editorHelperRow: {
    borderTopColor: colors.glassBorderSubtle,
    borderTopWidth: 1,
    flexDirection: 'row',
    gap: spacing.md,
    paddingTop: spacing.xl,
  },
  editorHelperText: {
    color: colors.textSubtle,
    flex: 1,
    fontSize: typography.bodySm,
    lineHeight: typography.bodySmLineHeight,
  },
  inputError: {
    backgroundColor: colors.dangerSurface,
    borderColor: colors.danger,
  },
  errorText: {
    color: colors.danger,
    fontSize: typography.labelCaps,
    lineHeight: 18,
  },
  warningText: {
    backgroundColor: colors.warningSurface,
    borderColor: colors.warningBorder,
    borderRadius: radii.md,
    borderWidth: 1,
    color: colors.warningText,
    fontSize: typography.bodySm,
    lineHeight: typography.bodySmLineHeight,
    padding: spacing.md,
  },
  actionsRow: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  deleteConfirmation: {
    backgroundColor: colors.dangerSurface,
    borderColor: colors.dangerBorder,
    borderRadius: radii.lg,
    borderWidth: 1,
    gap: spacing.sm,
    padding: spacing.md,
  },
  confirmationTitle: {
    color: colors.danger,
    fontSize: typography.panelTitle,
    fontWeight: '800',
  },
});
