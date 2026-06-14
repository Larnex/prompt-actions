import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { Button, SectionHeader, colors, opacity, radii, spacing, typography } from '../../shared/ui';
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

  const validation = validateTemplateEditorDraft(draft);
  const hasBlockingError = validation.titleError !== null || validation.bodyError !== null;
  const shouldShowTitleError = hasAttemptedSave && validation.titleError !== null;
  const shouldShowBodyError = hasAttemptedSave && validation.bodyError !== null;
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

      <View style={styles.hero}>
        <Text style={styles.heading}>{isEditMode ? 'Edit Template' : 'New Template'}</Text>
        <Text style={styles.helperText}>
          Design a custom prompt action for selected text to streamline your workflow.
        </Text>
      </View>

      <View style={styles.formStack}>
        <View style={styles.fieldGroup}>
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

        <Pressable
          accessibilityRole="switch"
          accessibilityState={{ checked: draft.isEnabledInPopup }}
          onPress={() => {
            setDraft((currentDraft) => ({
              ...currentDraft,
              isEnabledInPopup: !currentDraft.isEnabledInPopup,
            }));
          }}
          style={({ pressed }) => [styles.settingRow, pressed ? styles.pressed : null]}
          testID="template-editor-popup-toggle"
        >
          <View style={styles.settingTextColumn}>
            <Text style={styles.settingTitle}>Context Menu Action</Text>
            <Text style={styles.settingBody}>Show when text is selected globally</Text>
          </View>
          <View style={[styles.toggleTrack, draft.isEnabledInPopup ? styles.toggleTrackOn : null]}>
            <View style={[styles.toggleThumb, draft.isEnabledInPopup ? styles.toggleThumbOn : null]} />
          </View>
        </Pressable>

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
        {validation.missingSelectionWarning ? (
          <Text style={styles.warningText} testID="template-editor-selection-warning">
            {validation.missingSelectionWarning}
          </Text>
        ) : null}
      </View>

      {saveError ? <Text style={styles.errorText}>{saveError}</Text> : null}

      {isEditMode ? (
        <View style={styles.detailActions}>
          <SectionHeader
            helperText="Duplicate this template for a variation, or delete it from local templates."
            title="Template actions"
          />
          <View style={styles.actionsRow}>
            <Button
              disabled={isSaving}
              label="Duplicate template"
              onPress={onDuplicate}
              testID="template-management-duplicate-button"
              tone="secondary"
            />
            <Button
              disabled={isSaving}
              label="Delete template"
              onPress={onRequestDelete}
              testID="template-management-delete-button"
              tone="danger"
            />
          </View>
          {isDeleteConfirmationVisible ? (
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
    justifyContent: 'space-between',
  },
  backButton: {
    alignItems: 'center',
    borderRadius: radii.lg,
    height: 48,
    justifyContent: 'center',
    width: 48,
  },
  saveButton: {
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderRadius: radii.lg,
    justifyContent: 'center',
    minHeight: 48,
    paddingHorizontal: spacing.xxl,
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
  hero: {
    gap: spacing.md,
    paddingTop: spacing.xl,
  },
  heading: {
    color: colors.text,
    fontSize: 44,
    fontWeight: '900',
    letterSpacing: -0.8,
    lineHeight: 48,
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
  settingRow: {
    alignItems: 'center',
    backgroundColor: colors.glassInput,
    borderColor: colors.glassBorder,
    borderRadius: radii.lg,
    borderWidth: 1,
    flexDirection: 'row',
    gap: spacing.md,
    justifyContent: 'space-between',
    padding: spacing.xxl,
  },
  settingTextColumn: {
    flex: 1,
    gap: spacing.xs,
  },
  settingTitle: {
    color: colors.text,
    fontSize: typography.bodyMd,
    fontWeight: '800',
    lineHeight: typography.bodyMdLineHeight,
  },
  settingBody: {
    color: colors.textSubtle,
    fontSize: typography.bodySm,
    lineHeight: typography.bodySmLineHeight,
  },
  toggleTrack: {
    backgroundColor: colors.glassInput,
    borderRadius: radii.pill,
    height: 32,
    justifyContent: 'center',
    padding: spacing.xs,
    width: 56,
  },
  toggleTrackOn: {
    backgroundColor: colors.primary,
  },
  toggleThumb: {
    backgroundColor: colors.text,
    borderRadius: radii.pill,
    height: 24,
    width: 24,
  },
  toggleThumbOn: {
    alignSelf: 'flex-end',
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
  detailActions: {
    borderTopColor: colors.glassBorder,
    borderTopWidth: 1,
    gap: spacing.md,
    paddingTop: spacing.lg,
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
