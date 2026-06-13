import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { filterTemplates } from './templateFilters';
import { groupTemplatesByCategory } from './templateGrouping';
import type { PromptTemplate } from './templateTypes';

type TemplatePickerProps = {
  canGeneratePrompt: boolean;
  templates: PromptTemplate[];
  onSelectTemplate: (template: PromptTemplate) => void;
  onTogglePopupEnabled: (template: PromptTemplate) => void;
  updatingTemplateId?: string | null;
};

export function TemplatePicker({
  canGeneratePrompt,
  templates,
  onSelectTemplate,
  onTogglePopupEnabled,
  updatingTemplateId = null,
}: TemplatePickerProps) {
  const [searchQuery, setSearchQuery] = useState('');

  const templateGroups = useMemo(() => {
    const filteredTemplates = filterTemplates(templates, {
      searchQuery,
    });

    return groupTemplatesByCategory(filteredTemplates);
  }, [searchQuery, templates]);

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Preview a local draft</Text>
      <Text style={styles.helperText}>
        Choose a local template to preview output from the draft source above. Popup visibility stays in shared local storage.
      </Text>
      <TextInput
        accessibilityLabel="Search templates"
        autoCapitalize="none"
        autoCorrect={false}
        onChangeText={setSearchQuery}
        placeholder="Search templates"
        style={styles.searchInput}
        value={searchQuery}
      />
      {!canGeneratePrompt ? (
        <View style={styles.noticeBox}>
          <Text style={styles.noticeText}>
            Enter local draft source text above, then tap a template to preview a generated prompt in this management app.
          </Text>
        </View>
      ) : null}

      {templateGroups.length === 0 ? (
        <View style={styles.emptyBox}>
          <Text style={styles.emptyTitle}>No draft templates found</Text>
          <Text style={styles.emptyText}>Try a different search or create a template in Template management.</Text>
        </View>
      ) : null}

      {templateGroups.map((group) => (
        <View key={group.category} style={styles.categoryGroup}>
          <Text style={styles.categoryTitle}>{group.category}</Text>
          <View style={styles.templateList}>
            {group.templates.map((template) => {
              const isUpdating = updatingTemplateId !== null;

              return (
                <View key={template.id} style={styles.templateRow}>
                  <Pressable
                    accessibilityLabel={`Generate prompt with ${template.title}`}
                    accessibilityRole="button"
                    onPress={() => {
                      onSelectTemplate(template);
                    }}
                    style={({ pressed }) => [
                      styles.templateButton,
                      !template.isEnabledInPopup ? styles.templateButtonDisabledForPopup : null,
                      pressed ? styles.templateButtonPressed : null,
                    ]}
                  >
                    <Text style={styles.templateTitle}>{template.title}</Text>
                    <Text style={styles.templateMeta}>
                      {template.isEnabledInPopup ? 'Shown in popup' : 'Hidden from popup'}
                    </Text>
                  </Pressable>
                  <View style={styles.templateActions}>
                    <Pressable
                      accessibilityLabel={`${
                        template.isEnabledInPopup ? 'Hide from popup' : 'Show in popup'
                      } ${template.title}`}
                      accessibilityRole="button"
                      disabled={isUpdating}
                      onPress={() => {
                        onTogglePopupEnabled(template);
                      }}
                      style={({ pressed }) => [
                        styles.popupToggleButton,
                        template.isEnabledInPopup ? styles.popupToggleButtonActive : null,
                        isUpdating ? styles.smallActionButtonDisabled : null,
                        pressed ? styles.templateButtonPressed : null,
                      ]}
                    >
                      <Text
                        style={
                          template.isEnabledInPopup
                            ? styles.popupToggleButtonTextActive
                            : styles.popupToggleButtonText
                        }
                      >
                        {template.isEnabledInPopup ? 'Popup on' : 'Popup off'}
                      </Text>
                    </Pressable>
                  </View>
                </View>
              );
            })}
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 14,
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
  searchInput: {
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: '#0f172a',
    backgroundColor: '#ffffff',
    fontSize: 15,
  },
  noticeBox: {
    borderWidth: 1,
    borderColor: '#fde68a',
    borderRadius: 12,
    padding: 12,
    backgroundColor: '#fffbeb',
  },
  noticeText: {
    color: '#92400e',
    fontSize: 14,
    lineHeight: 20,
  },
  emptyBox: {
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 12,
    padding: 12,
    backgroundColor: '#f8fafc',
  },
  emptyTitle: {
    marginBottom: 4,
    color: '#0f172a',
    fontSize: 15,
    fontWeight: '700',
  },
  emptyText: {
    color: '#475569',
    fontSize: 14,
    lineHeight: 20,
  },
  categoryGroup: {
    gap: 8,
  },
  categoryTitle: {
    color: '#334155',
    fontSize: 13,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  templateList: {
    gap: 8,
  },
  templateRow: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'stretch',
  },
  templateButton: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 12,
    padding: 12,
    backgroundColor: '#f8fafc',
  },
  templateButtonDisabledForPopup: {
    borderColor: '#cbd5e1',
    backgroundColor: '#f1f5f9',
  },
  templateButtonPressed: {
    borderColor: '#2563eb',
    backgroundColor: '#eff6ff',
  },
  templateTitle: {
    color: '#0f172a',
    fontSize: 15,
    fontWeight: '600',
  },
  templateMeta: {
    marginTop: 4,
    color: '#64748b',
    fontSize: 12,
  },
  templateActions: {
    width: 92,
    gap: 6,
  },
  smallActionButton: {
    minHeight: 42,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 12,
    backgroundColor: '#ffffff',
  },
  smallActionButtonDisabled: {
    opacity: 0.55,
  },
  popupToggleButton: {
    minHeight: 42,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 12,
    paddingHorizontal: 6,
    backgroundColor: '#ffffff',
  },
  popupToggleButtonActive: {
    borderColor: '#2563eb',
    backgroundColor: '#eff6ff',
  },
  popupToggleButtonText: {
    color: '#475569',
    fontSize: 11,
    fontWeight: '700',
    textAlign: 'center',
  },
  popupToggleButtonTextActive: {
    color: '#1d4ed8',
    fontSize: 11,
    fontWeight: '700',
    textAlign: 'center',
  },
});
