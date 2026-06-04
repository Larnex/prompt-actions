import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import {
  createEmptyTemplateDraft,
  draftFromTemplate,
  validateTemplateEditorDraft,
  type TemplateEditorDraft,
} from './templateEditorState';
import { SELECTION_VARIABLE } from './templateInterpolation';
import { TEMPLATE_CATEGORIES, type PromptTemplate } from './templateTypes';

type TemplateEditorProps = {
  mode: 'create' | 'edit';
  template?: PromptTemplate;
  isSaving?: boolean;
  saveError?: string | null;
  onCancel: () => void;
  onSave: (draft: TemplateEditorDraft) => void;
};

export function TemplateEditor({
  mode,
  template,
  isSaving = false,
  saveError = null,
  onCancel,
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

  return (
    <View style={styles.container} testID="template-editor-root">
      <View style={styles.header}>
        <Text style={styles.heading}>{mode === 'create' ? 'Create template' : 'Edit template'}</Text>
        <Text style={styles.helperText}>
          Templates are saved locally in shared SQLite storage. Use {SELECTION_VARIABLE} where selected text should be inserted.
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
          placeholder="Summarize for study"
          style={[styles.textInput, shouldShowTitleError ? styles.inputError : null]}
          value={draft.title}
        />
        {shouldShowTitleError ? <Text style={styles.errorText}>{validation.titleError}</Text> : null}
      </View>

      <View style={styles.fieldGroup}>
        <Text style={styles.label}>Category</Text>
        <View style={styles.categoryGrid}>
          {TEMPLATE_CATEGORIES.map((category) => (
            <Pressable
              accessibilityRole="button"
              key={category}
              testID={`template-editor-category-${category.toLowerCase()}`}
              onPress={() => {
                setDraft((currentDraft) => ({ ...currentDraft, category }));
              }}
              style={({ pressed }) => [
                styles.categoryButton,
                draft.category === category ? styles.categoryButtonActive : null,
                pressed ? styles.buttonPressed : null,
              ]}
            >
              <Text style={draft.category === category ? styles.categoryButtonTextActive : styles.categoryButtonText}>
                {category}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>

      <View style={styles.fieldGroup}>
        <Text style={styles.label}>Template body</Text>
        <TextInput
          accessibilityLabel="Template body"
          multiline
          testID="template-editor-body-input"
          onChangeText={(body) => {
            setDraft((currentDraft) => ({ ...currentDraft, body }));
          }}
          placeholder={`Explain the selected text clearly.\n\nSelected text:\n${SELECTION_VARIABLE}`}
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

      <View style={styles.toggleGroup}>
        <Pressable
          accessibilityRole="button"
          onPress={() => {
            setDraft((currentDraft) => ({ ...currentDraft, isFavorite: !currentDraft.isFavorite }));
          }}
          testID="template-editor-favorite-toggle"
          style={({ pressed }) => [
            styles.toggleButton,
            draft.isFavorite ? styles.favoriteButtonActive : null,
            pressed ? styles.buttonPressed : null,
          ]}
        >
          <Text style={draft.isFavorite ? styles.favoriteButtonTextActive : styles.toggleButtonText}>
            {draft.isFavorite ? 'Favorite on' : 'Favorite off'}
          </Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          onPress={() => {
            setDraft((currentDraft) => ({
              ...currentDraft,
              isEnabledInPopup: !currentDraft.isEnabledInPopup,
            }));
          }}
          testID="template-editor-popup-toggle"
          style={({ pressed }) => [
            styles.toggleButton,
            draft.isEnabledInPopup ? styles.popupButtonActive : null,
            pressed ? styles.buttonPressed : null,
          ]}
        >
          <Text style={draft.isEnabledInPopup ? styles.popupButtonTextActive : styles.toggleButtonText}>
            {draft.isEnabledInPopup ? 'Popup enabled' : 'Popup disabled'}
          </Text>
        </Pressable>
      </View>

      {saveError ? <Text style={styles.errorText}>{saveError}</Text> : null}

      <View style={styles.actionsRow}>
        <Pressable
          accessibilityRole="button"
          disabled={isSaving}
          onPress={onCancel}
          testID="template-editor-cancel-button"
          style={({ pressed }) => [
            styles.secondaryButton,
            isSaving ? styles.buttonDisabled : null,
            pressed ? styles.buttonPressed : null,
          ]}
        >
          <Text style={styles.secondaryButtonText}>Cancel</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          disabled={isSaving}
          onPress={() => {
            setHasAttemptedSave(true);

            if (!hasBlockingError) {
              onSave(draft);
            }
          }}
          testID="template-editor-save-button"
          style={({ pressed }) => [
            styles.primaryButton,
            isSaving ? styles.buttonDisabled : null,
            pressed ? styles.buttonPressed : null,
          ]}
        >
          <Text style={styles.primaryButtonText}>{isSaving ? 'Saving…' : 'Save template'}</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 16,
  },
  header: {
    gap: 8,
  },
  heading: {
    color: '#0f172a',
    fontSize: 18,
    fontWeight: '700',
  },
  helperText: {
    color: '#475569',
    fontSize: 14,
    lineHeight: 20,
  },
  fieldGroup: {
    gap: 8,
  },
  label: {
    color: '#334155',
    fontSize: 13,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  textInput: {
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: '#0f172a',
    backgroundColor: '#ffffff',
    fontSize: 15,
  },
  bodyInput: {
    minHeight: 180,
    maxHeight: 320,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 12,
    padding: 12,
    color: '#0f172a',
    backgroundColor: '#ffffff',
    fontSize: 15,
    lineHeight: 22,
  },
  inputError: {
    borderColor: '#ef4444',
    backgroundColor: '#fef2f2',
  },
  errorText: {
    color: '#b91c1c',
    fontSize: 13,
    lineHeight: 18,
  },
  warningText: {
    color: '#92400e',
    fontSize: 13,
    lineHeight: 18,
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  categoryButton: {
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: '#ffffff',
  },
  categoryButtonActive: {
    borderColor: '#2563eb',
    backgroundColor: '#eff6ff',
  },
  categoryButtonText: {
    color: '#475569',
    fontSize: 13,
    fontWeight: '700',
  },
  categoryButtonTextActive: {
    color: '#1d4ed8',
    fontSize: 13,
    fontWeight: '700',
  },
  toggleGroup: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  toggleButton: {
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 9,
    backgroundColor: '#ffffff',
  },
  favoriteButtonActive: {
    borderColor: '#f59e0b',
    backgroundColor: '#fffbeb',
  },
  favoriteButtonTextActive: {
    color: '#d97706',
    fontSize: 13,
    fontWeight: '700',
  },
  popupButtonActive: {
    borderColor: '#2563eb',
    backgroundColor: '#eff6ff',
  },
  popupButtonTextActive: {
    color: '#1d4ed8',
    fontSize: 13,
    fontWeight: '700',
  },
  toggleButtonText: {
    color: '#334155',
    fontSize: 13,
    fontWeight: '700',
  },
  actionsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  primaryButton: {
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    backgroundColor: '#2563eb',
  },
  primaryButtonText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '700',
  },
  secondaryButton: {
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    backgroundColor: '#ffffff',
  },
  secondaryButtonText: {
    color: '#334155',
    fontSize: 14,
    fontWeight: '700',
  },
  buttonDisabled: {
    opacity: 0.55,
  },
  buttonPressed: {
    opacity: 0.8,
  },
});
