import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { DEFAULT_PROMPT_TEMPLATES } from './defaultTemplates';
import { filterTemplates } from './templateFilters';
import { groupTemplatesByCategory } from './templateGrouping';
import type { PromptTemplate } from './templateTypes';

const initialFavoriteTemplateIds = new Set(
  DEFAULT_PROMPT_TEMPLATES.filter((template) => template.isFavorite).map((template) => template.id),
);

type TemplatePickerProps = {
  canGeneratePrompt: boolean;
  onSelectTemplate: (template: PromptTemplate) => void;
};

export function TemplatePicker({ canGeneratePrompt, onSelectTemplate }: TemplatePickerProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [favoriteTemplateIds, setFavoriteTemplateIds] = useState<ReadonlySet<string>>(
    initialFavoriteTemplateIds,
  );
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);

  const templateGroups = useMemo(() => {
    const filteredTemplates = filterTemplates(DEFAULT_PROMPT_TEMPLATES, {
      searchQuery,
      favoriteTemplateIds,
      showFavoritesOnly,
    });

    return groupTemplatesByCategory(filteredTemplates);
  }, [favoriteTemplateIds, searchQuery, showFavoritesOnly]);

  function handleToggleFavorite(templateId: string) {
    setFavoriteTemplateIds((currentFavoriteIds) => {
      const nextFavoriteIds = new Set(currentFavoriteIds);
      if (nextFavoriteIds.has(templateId)) {
        nextFavoriteIds.delete(templateId);
      } else {
        nextFavoriteIds.add(templateId);
      }

      return nextFavoriteIds;
    });
  }

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Choose a template</Text>
      <Text style={styles.helperText}>
        Search and favorites are local to this session. Favorites are not saved yet.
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
            Select text from Android first, then tap a template to generate a prompt.
          </Text>
        </View>
      ) : null}

      {templateGroups.length === 0 ? (
        <View style={styles.emptyBox}>
          <Text style={styles.emptyTitle}>No templates found</Text>
          <Text style={styles.emptyText}>Try a different search or turn off the favorites filter.</Text>
        </View>
      ) : null}

      {templateGroups.map((group) => (
        <View key={group.category} style={styles.categoryGroup}>
          <Text style={styles.categoryTitle}>{group.category}</Text>
          <View style={styles.templateList}>
            {group.templates.map((template) => {
              const isFavorite = favoriteTemplateIds.has(template.id);

              return (
                <View key={template.id} style={styles.templateRow}>
                  <Pressable
                    accessibilityRole="button"
                    onPress={() => {
                      onSelectTemplate(template);
                    }}
                    style={({ pressed }) => [
                      styles.templateButton,
                      pressed ? styles.templateButtonPressed : null,
                    ]}
                  >
                    <Text style={styles.templateTitle}>{template.title}</Text>
                    <Text style={styles.templateMeta}>
                      {isFavorite ? 'Favorite template' : 'Not favorited'}
                    </Text>
                  </Pressable>
                  <Pressable
                    accessibilityLabel={`${isFavorite ? 'Remove favorite' : 'Add favorite'} ${template.title}`}
                    accessibilityRole="button"
                    onPress={() => {
                      handleToggleFavorite(template.id);
                    }}
                    style={({ pressed }) => [
                      styles.favoriteButton,
                      isFavorite ? styles.favoriteButtonActive : null,
                      pressed ? styles.favoriteButtonPressed : null,
                    ]}
                  >
                    <Text style={isFavorite ? styles.favoriteButtonTextActive : styles.favoriteButtonText}>
                      {isFavorite ? '★' : '☆'}
                    </Text>
                  </Pressable>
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
  favoriteButton: {
    width: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 12,
    backgroundColor: '#ffffff',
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
