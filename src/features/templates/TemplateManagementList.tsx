import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Button, EmptyState, SearchField, SectionHeader, colors, radii, spacing, typography } from '../../shared/ui';
import { filterTemplates } from './templateFilters';
import { getTemplateBodyPreview } from './templateBodyPreview';
import type { PromptTemplate } from './templateTypes';

type TemplateManagementListProps = {
  templates: PromptTemplate[];
  onCancelDeleteTemplate: () => void;
  onConfirmDeleteTemplate: (template: PromptTemplate) => void;
  onCreateTemplate: () => void;
  onEditTemplate: (template: PromptTemplate) => void;
  onDuplicateTemplate: (template: PromptTemplate) => void;
  onRequestDeleteTemplate: (template: PromptTemplate) => void;
  onToggleFavorite: (template: PromptTemplate) => void;
  onTogglePopupEnabled: (template: PromptTemplate) => void;
  pendingDeleteTemplateId?: string | null;
  updatingTemplateId?: string | null;
};

type PopupSection = {
  key: 'shown' | 'hidden';
  title: string;
  helperText: string;
  templates: PromptTemplate[];
};

export function TemplateManagementList({
  templates,
  onCreateTemplate,
  onEditTemplate,
  onToggleFavorite,
  onTogglePopupEnabled,
  updatingTemplateId = null,
}: TemplateManagementListProps) {
  const [searchQuery, setSearchQuery] = useState('');

  const favoriteTemplateIds = useMemo(
    () => new Set(templates.filter((template) => template.isFavorite).map((template) => template.id)),
    [templates],
  );

  const filteredTemplates = useMemo(
    () =>
      filterTemplates(templates, {
        searchQuery,
        favoriteTemplateIds,
        showFavoritesOnly: false,
      }),
    [favoriteTemplateIds, searchQuery, templates],
  );

  const popupSections = useMemo<PopupSection[]>(
    () => [
      {
        key: 'shown',
        title: 'Shown in popup',
        helperText: 'Available in the selected-text popup.',
        templates: filteredTemplates.filter((template) => template.isEnabledInPopup),
      },
      {
        key: 'hidden',
        title: 'Hidden templates',
        helperText: 'Saved locally but not shown in the popup.',
        templates: filteredTemplates.filter((template) => !template.isEnabledInPopup),
      },
    ],
    [filteredTemplates],
  );

  const popupEnabledCount = templates.filter((template) => template.isEnabledInPopup).length;
  const favoriteCount = templates.filter((template) => template.isFavorite).length;
  const isUpdating = updatingTemplateId !== null;

  return (
    <View style={styles.container} testID="template-management-root">
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <View style={styles.titleColumn}>
            <Text style={styles.heading}>Templates</Text>
            <Text style={styles.helperText}>
              Choose what appears in the selected-text popup and keep reusable prompts organized.
            </Text>
          </View>
          <Button
            disabled={isUpdating}
            label="+ New template"
            onPress={onCreateTemplate}
            testID="template-management-create-button"
          />
        </View>
        <Text style={styles.summaryText}>
          {templates.length} templates · {popupEnabledCount} shown · {favoriteCount} favorites
        </Text>
      </View>

      <SearchField
        label="Search templates"
        onChangeText={setSearchQuery}
        placeholder="Search templates"
        testID="template-management-search-input"
        value={searchQuery}
      />

      {templates.length === 0 ? (
        <EmptyState
          body="Create a reusable prompt template, or restore bundled defaults from Settings."
          title="No templates yet"
        />
      ) : null}

      {templates.length > 0 && filteredTemplates.length === 0 ? (
        <EmptyState
          body="Try a different search, or clear the search field to show every local template."
          title="No templates found"
        />
      ) : null}

      {filteredTemplates.length > 0
        ? popupSections.map((section) => (
            <View key={section.key} style={styles.section} testID={`template-management-${section.key}-section`}>
              <SectionHeader count={section.templates.length} helperText={section.helperText} title={section.title} />
              {section.templates.length > 0 ? (
                <View style={styles.rowList}>
                  {section.templates.map((template) => (
                    <TemplateCompactRow
                      disabled={isUpdating}
                      key={template.id}
                      onEditTemplate={onEditTemplate}
                      onToggleFavorite={onToggleFavorite}
                      onTogglePopupEnabled={onTogglePopupEnabled}
                      template={template}
                    />
                  ))}
                </View>
              ) : (
                <Text style={styles.sectionEmptyText}>
                  {searchQuery.trim().length > 0 ? 'No matches in this section.' : 'No templates in this section.'}
                </Text>
              )}
            </View>
          ))
        : null}
    </View>
  );
}

type TemplateCompactRowProps = {
  disabled: boolean;
  onEditTemplate: (template: PromptTemplate) => void;
  onToggleFavorite: (template: PromptTemplate) => void;
  onTogglePopupEnabled: (template: PromptTemplate) => void;
  template: PromptTemplate;
};

function TemplateCompactRow({
  disabled,
  onEditTemplate,
  onToggleFavorite,
  onTogglePopupEnabled,
  template,
}: TemplateCompactRowProps) {
  const bodyPreview = getTemplateBodyPreview(template.body);

  return (
    <Pressable
      accessibilityLabel={`Edit ${template.title}`}
      accessibilityRole="button"
      disabled={disabled}
      onPress={() => {
        onEditTemplate(template);
      }}
      style={({ pressed }) => [
        styles.templateRow,
        disabled ? styles.disabled : null,
        pressed ? styles.pressed : null,
      ]}
      testID="template-management-card"
    >
      <Pressable
        accessibilityLabel={`${template.isFavorite ? 'Remove favorite' : 'Add favorite'} ${template.title}`}
        accessibilityRole="button"
        disabled={disabled}
        onPress={(event) => {
          event.stopPropagation();
          onToggleFavorite(template);
        }}
        style={({ pressed }) => [
          styles.favoriteButton,
          template.isFavorite ? styles.favoriteButtonActive : null,
          pressed ? styles.pressed : null,
        ]}
        testID="template-management-favorite-button"
      >
        <Text style={template.isFavorite ? styles.favoriteTextActive : styles.favoriteText}>
          {template.isFavorite ? '★' : '☆'}
        </Text>
      </Pressable>

      <View style={styles.categoryIcon}>
        <Text style={styles.categoryIconText}>{getCategoryIcon(template.category)}</Text>
      </View>

      <View style={styles.rowTextColumn}>
        <Text numberOfLines={1} style={styles.templateTitle}>
          {template.title}
        </Text>
        <Text numberOfLines={1} style={styles.bodyPreview}>
          {bodyPreview}
        </Text>
      </View>

      <Pressable
        accessibilityLabel={`${template.isEnabledInPopup ? 'Hide from popup' : 'Show in popup'} ${template.title}`}
        accessibilityRole="switch"
        accessibilityState={{ checked: template.isEnabledInPopup }}
        disabled={disabled}
        onPress={(event) => {
          event.stopPropagation();
          onTogglePopupEnabled(template);
        }}
        style={({ pressed }) => [
          styles.popupToggle,
          template.isEnabledInPopup ? styles.popupToggleOn : null,
          pressed ? styles.pressed : null,
        ]}
        testID="template-management-popup-toggle-button"
      >
        <View style={[styles.popupToggleThumb, template.isEnabledInPopup ? styles.popupToggleThumbOn : null]} />
        <Text style={template.isEnabledInPopup ? styles.popupToggleTextOn : styles.popupToggleText}>
          {template.isEnabledInPopup ? 'On' : 'Off'}
        </Text>
      </Pressable>
    </Pressable>
  );
}

function getCategoryIcon(category: PromptTemplate['category']): string {
  switch (category) {
    case 'Reading':
      return 'R';
    case 'Study':
      return 'S';
    case 'Writing':
      return 'W';
    case 'Thinking':
      return 'T';
    case 'Coding':
      return 'C';
    case 'Translation':
      return 'Tr';
  }
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.lg,
  },
  header: {
    gap: spacing.sm,
  },
  titleRow: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    gap: spacing.md,
    justifyContent: 'space-between',
  },
  titleColumn: {
    flex: 1,
    gap: spacing.xs,
  },
  heading: {
    color: colors.text,
    fontSize: typography.heading,
    fontWeight: '800',
  },
  helperText: {
    color: colors.textMuted,
    fontSize: typography.body,
    lineHeight: 20,
  },
  summaryText: {
    color: colors.textMuted,
    fontSize: typography.small,
    fontWeight: '700',
  },
  section: {
    gap: spacing.sm,
  },
  rowList: {
    gap: spacing.sm,
  },
  sectionEmptyText: {
    color: colors.textSubtle,
    fontSize: typography.body,
    lineHeight: 20,
  },
  templateRow: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radii.md,
    borderWidth: 1,
    flexDirection: 'row',
    gap: spacing.sm,
    minHeight: 68,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  disabled: {
    opacity: 0.55,
  },
  pressed: {
    opacity: 0.78,
  },
  favoriteButton: {
    alignItems: 'center',
    borderColor: colors.border,
    borderRadius: radii.pill,
    borderWidth: 1,
    height: 36,
    justifyContent: 'center',
    width: 36,
  },
  favoriteButtonActive: {
    backgroundColor: '#fffbeb',
    borderColor: '#f59e0b',
  },
  favoriteText: {
    color: colors.textSubtle,
    fontSize: 20,
    fontWeight: '800',
  },
  favoriteTextActive: {
    color: '#d97706',
    fontSize: 20,
    fontWeight: '800',
  },
  categoryIcon: {
    alignItems: 'center',
    backgroundColor: colors.surfaceMuted,
    borderRadius: radii.md,
    height: 40,
    justifyContent: 'center',
    width: 40,
  },
  categoryIconText: {
    color: colors.primaryDark,
    fontSize: typography.subheading,
    fontWeight: '800',
  },
  rowTextColumn: {
    flex: 1,
    gap: spacing.xs,
    minWidth: 0,
  },
  templateTitle: {
    color: colors.text,
    fontSize: typography.subheading,
    fontWeight: '800',
  },
  bodyPreview: {
    color: colors.textMuted,
    fontSize: typography.body,
  },
  popupToggle: {
    alignItems: 'center',
    backgroundColor: '#f1f5f9',
    borderColor: colors.border,
    borderRadius: radii.pill,
    borderWidth: 1,
    flexDirection: 'row',
    gap: spacing.xs,
    minWidth: 70,
    paddingHorizontal: spacing.xs,
    paddingVertical: spacing.xs,
  },
  popupToggleOn: {
    backgroundColor: colors.primarySoft,
    borderColor: colors.primary,
  },
  popupToggleThumb: {
    backgroundColor: colors.textSubtle,
    borderRadius: radii.pill,
    height: 18,
    width: 18,
  },
  popupToggleThumbOn: {
    backgroundColor: colors.primary,
  },
  popupToggleText: {
    color: colors.textMuted,
    fontSize: typography.small,
    fontWeight: '800',
  },
  popupToggleTextOn: {
    color: colors.primaryDark,
    fontSize: typography.small,
    fontWeight: '800',
  },
});
