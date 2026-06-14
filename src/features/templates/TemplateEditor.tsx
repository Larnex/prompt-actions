import { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';

import { Button, Card, SectionHeader, ToggleRow, colors, radii, spacing, typography } from '../../shared/ui';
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

  return (
    <Card style={styles.container} testID="template-editor-root">
      <View style={styles.header}>
        <Text style={styles.eyebrow}>{isEditMode ? 'Template detail' : 'New template'}</Text>
        <Text style={styles.heading}>{isEditMode ? 'Edit template' : 'Create template'}</Text>
        <Text style={styles.helperText}>
          Keep reusable instructions local to this device. Add {SELECTION_VARIABLE} where selected text should appear.
        </Text>
      </View>

      <View style={styles.fieldGroup}>
        <Text style={styles.label}>Title</Text>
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
          placeholder="Summarize for study"
          placeholderTextColor={colors.textSubtle}
          style={[styles.textInput, shouldShowTitleError ? styles.inputError : null]}
          value={draft.title}
        />
        {shouldShowTitleError ? <Text style={styles.errorText}>{validation.titleError}</Text> : null}
      </View>


      <View style={styles.toggleGroup}>
        <ToggleRow
          body="Control whether this template appears in the selected-text popup."
          isOn={draft.isEnabledInPopup}
          onPress={() => {
            setDraft((currentDraft) => ({
              ...currentDraft,
              isEnabledInPopup: !currentDraft.isEnabledInPopup,
            }));
          }}
          title={draft.isEnabledInPopup ? 'Shown in popup' : 'Hidden from popup'}
          testID="template-editor-popup-toggle"
        />
      </View>

      <View style={styles.fieldGroup}>
        <Text style={styles.label}>Prompt body</Text>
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
          style={[styles.bodyInput, shouldShowBodyError ? styles.inputError : null]}
          textAlignVertical="top"
          value={draft.body}
        />
        {shouldShowBodyError ? <Text style={styles.errorText}>{validation.bodyError}</Text> : null}
        {validation.missingSelectionWarning ? (
          <Text style={styles.warningText} testID="template-editor-selection-warning">
            {validation.missingSelectionWarning}
          </Text>
        ) : null}
      </View>

      {saveError ? <Text style={styles.errorText}>{saveError}</Text> : null}

      <View style={styles.actionsRow}>
        <Button disabled={isSaving} label="Cancel" onPress={onCancel} testID="template-editor-cancel-button" tone="secondary" />
        <Button
          disabled={isSaving}
          label={isSaving ? 'Saving…' : 'Save template'}
          onPress={() => {
            setHasAttemptedSave(true);

            if (!hasBlockingError) {
              onSave(draft);
            }
          }}
          testID="template-editor-save-button"
        />
      </View>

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
    </Card>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.lg,
  },
  header: {
    gap: spacing.xs,
  },
  eyebrow: {
    color: colors.primarySoft,
    fontSize: typography.labelCaps,
    fontWeight: '800',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  heading: {
    color: colors.text,
    fontSize: typography.panelTitle,
    fontWeight: '800',
  },
  helperText: {
    color: colors.textMuted,
    fontSize: typography.bodySm,
    lineHeight: typography.bodySmLineHeight,
  },
  fieldGroup: {
    gap: spacing.sm,
  },
  label: {
    color: colors.textMuted,
    fontSize: typography.labelCaps,
    fontWeight: '800',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  textInput: {
    backgroundColor: colors.glassInput,
    borderColor: colors.glassBorder,
    borderRadius: radii.md,
    borderWidth: 1,
    color: colors.text,
    fontSize: typography.bodyMd,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
  },
  bodyInput: {
    backgroundColor: colors.glassInput,
    borderColor: colors.glassBorder,
    borderRadius: radii.md,
    borderWidth: 1,
    color: colors.text,
    fontSize: typography.bodyMd,
    lineHeight: typography.bodyMdLineHeight,
    maxHeight: 340,
    minHeight: 200,
    padding: spacing.md,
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
  toggleGroup: {
    gap: spacing.sm,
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
