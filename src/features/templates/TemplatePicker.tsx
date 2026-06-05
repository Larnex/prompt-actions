import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { filterTemplates } from './templateFilters';
import { groupTemplatesByCategory } from './templateGrouping';
import type { PromptTemplate } from './templateTypes';

type TemplatePickerProps = {
  canGeneratePrompt: boolean;
  templates: PromptTemplate[];
  onSelectTemplate: (template: PromptTemplate) => void;
  onToggleFavorite: (template: PromptTemplate) => void;
  onTogglePopupEnabled: (template: PromptTemplate) => void;
  updatingTemplateId?: string | null;
};

export function TemplatePicker({
  canGeneratePrompt,
  templates,
  onSelectTemplate,
  onToggleFavorite,
  onTogglePopupEnabled,
  updatingTemplateId = null,
}: TemplatePickerProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);

  const favoriteTemplateIds = useMemo(
    () => new Set(templates.filter((template) => template.isFavorite).map((template) => template.id)),
    [templates],
  );

  const templateGroups = useMemo(() => {
    const filteredTemplates = filterTemplates(templates, {
      searchQuery,
      favoriteTemplateIds,
      showFavoritesOnly,
    });

    return groupTemplatesByCategory(filteredTemplates);
  }, [favoriteTemplateIds, searchQuery, showFavoritesOnly, templates]);

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Preview a local draft</Text>
      <Text style={styles.helperText}>
        Choose a local template to preview output from the draft source above. Popup visibility and favorites stay in shared local storage.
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
      <Pressable
        accessibilityRole="button"
        onPress={() => {
          setShowFavoritesOnly((currentValue) => !currentValue);
        }}
        style={({ pressed }) => [
          styles.filterButton,
          showFavoritesOnly ? styles.filterButtonActive : null,
          pressed ? styles.filterButtonPressed : null,
        ]}
      >
        <Text style={showFavoritesOnly ? styles.filterButtonTextActive : styles.filterButtonText}>
          {showFavoritesOnly ? 'Showing favorites only' : 'Show favorites only'}
        </Text>
      </Pressable>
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
          <Text style={styles.emptyText}>Try a different search, turn off the favorites filter, or create a template in Template management.</Text>
        </View>
      ) : null}

      {templateGroups.map((group) => (
        <View key={group.category} style={styles.categoryGroup}>
          <Text style={styles.categoryTitle}>{group.category}</Text>
          <View style={styles.templateList}>
            {group.templates.map((template) => {
              const isFavorite = favoriteTemplateIds.has(template.id);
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
                      {isFavorite ? 'Favorite' : 'Not favorited'} ·{' '}
                      {template.isEnabledInPopup ? 'Shown in popup' : 'Hidden from popup'}
                    </Text>
                  </Pressable>
                  <View style={styles.templateActions}>
                    <Pressable
                      accessibilityLabel={`${isFavorite ? 'Remove favorite' : 'Add favorite'} ${template.title}`}
                      accessibilityRole="button"
                      disabled={isUpdating}
                      onPress={() => {
                        onToggleFavorite(template);
                      }}
                      style={({ pressed }) => [
                        styles.smallActionButton,
                        isFavorite ? styles.favoriteButtonActive : null,
                        isUpdating ? styles.smallActionButtonDisabled : null,
                        pressed ? styles.favoriteButtonPressed : null,
                      ]}
                    >
                      <Text style={isFavorite ? styles.favoriteButtonTextActive : styles.favoriteButtonText}>
                        {isFavorite ? '★' : '☆'}
                      </Text>
                    </Pressable>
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
                        pressed ? styles.favoriteButtonPressed : null,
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
  filterButton: {
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: '#f8fafc',
  },
  filterButtonActive: {
    borderColor: '#2563eb',
    backgroundColor: '#eff6ff',
  },
  filterButtonPressed: {
    opacity: 0.8,
  },
  filterButtonText: {
    color: '#334155',
    fontSize: 14,
    fontWeight: '700',
  },
  filterButtonTextActive: {
    color: '#1d4ed8',
    fontSize: 14,
    fontWeight: '700',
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
  favoriteButtonActive: {
    borderColor: '#f59e0b',
    backgroundColor: '#fffbeb',
  },
  favoriteButtonPressed: {
    opacity: 0.8,
  },
  favoriteButtonText: {
    color: '#64748b',
    fontSize: 22,
  },
  favoriteButtonTextActive: {
    color: '#d97706',
    fontSize: 22,
  },
});
