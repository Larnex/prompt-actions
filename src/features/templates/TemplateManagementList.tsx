import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { filterTemplates } from './templateFilters';
import { groupTemplatesByCategory } from './templateGrouping';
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

export function TemplateManagementList({
  templates,
  onCancelDeleteTemplate,
  onConfirmDeleteTemplate,
  onCreateTemplate,
  onEditTemplate,
  onDuplicateTemplate,
  onRequestDeleteTemplate,
  onToggleFavorite,
  onTogglePopupEnabled,
  pendingDeleteTemplateId = null,
  updatingTemplateId = null,
}: TemplateManagementListProps) {
  const [searchQuery, setSearchQuery] = useState('');

  const favoriteTemplateIds = useMemo(
    () => new Set(templates.filter((template) => template.isFavorite).map((template) => template.id)),
    [templates],
  );

  const templateGroups = useMemo(() => {
    const filteredTemplates = filterTemplates(templates, {
      searchQuery,
      favoriteTemplateIds,
      showFavoritesOnly: false,
    });

    return groupTemplatesByCategory(filteredTemplates);
  }, [favoriteTemplateIds, searchQuery, templates]);

  const popupEnabledCount = templates.filter((template) => template.isEnabledInPopup).length;
  const favoriteCount = templates.filter((template) => template.isFavorite).length;

  return (
    <View style={styles.container} testID="template-management-root">
      <View style={styles.header}>
        <Text style={styles.heading}>Template management</Text>
        <Text style={styles.helperText}>
          Manage local templates, popup visibility, favorites, duplicate copies, and local deletes. Reorder is a future task.
        </Text>
        <Text style={styles.summaryText}>
          {templates.length} templates · {popupEnabledCount} shown in popup · {favoriteCount} favorites
        </Text>
        <Pressable
          accessibilityRole="button"
          disabled={updatingTemplateId !== null}
          onPress={onCreateTemplate}
          testID="template-management-create-button"
          style={({ pressed }) => [
            styles.createButton,
            updatingTemplateId !== null ? styles.actionButtonDisabled : null,
            pressed ? styles.actionButtonPressed : null,
          ]}
        >
          <Text style={styles.createButtonText}>Create template</Text>
        </Pressable>
      </View>

      <TextInput
        accessibilityLabel="Search managed templates"
        autoCapitalize="none"
        testID="template-management-search-input"
        autoCorrect={false}
        onChangeText={setSearchQuery}
        placeholder="Search managed templates"
        style={styles.searchInput}
        value={searchQuery}
      />

      {templates.length === 0 ? (
        <View style={styles.emptyBox}>
          <Text style={styles.emptyTitle}>No local templates yet</Text>
          <Text style={styles.emptyText}>Create a template to start managing local prompts. Bundled defaults can be restored from Settings if they were deleted.</Text>
        </View>
      ) : null}

      {templates.length > 0 && templateGroups.length === 0 ? (
        <View style={styles.emptyBox}>
          <Text style={styles.emptyTitle}>No managed templates found</Text>
          <Text style={styles.emptyText}>Try a different search, or clear the search field to show all local templates.</Text>
        </View>
      ) : null}

      {templateGroups.map((group) => (
        <View key={group.category} style={styles.categoryGroup}>
          <Text style={styles.categoryTitle}>{group.category}</Text>
          <View style={styles.templateList}>
            {group.templates.map((template) => {
              const isUpdating = updatingTemplateId !== null;
              const isPendingDelete = pendingDeleteTemplateId === template.id;

              return (
                <View key={template.id} style={styles.templateCard} testID="template-management-card">
                  <View style={styles.templateHeader}>
                    <View style={styles.templateTitleColumn}>
                      <Text style={styles.templateTitle}>{template.title}</Text>
                      <Text style={styles.templateMeta}>
                        {template.isDefault ? 'Default template' : 'User template'} · Sort {template.sortOrder}
                      </Text>
                    </View>
                    <View
                      style={[
                        styles.popupStatusBadge,
                        template.isEnabledInPopup ? styles.popupStatusBadgeOn : styles.popupStatusBadgeOff,
                      ]}
                    >
                      <Text
                        style={
                          template.isEnabledInPopup
                            ? styles.popupStatusBadgeTextOn
                            : styles.popupStatusBadgeTextOff
                        }
                      >
                        {template.isEnabledInPopup ? 'Popup on' : 'Popup off'}
                      </Text>
                    </View>
                  </View>

                  <Text style={styles.bodyPreview}>{getTemplateBodyPreview(template.body)}</Text>

                  <View style={styles.stateRow}>
                    <Text style={styles.stateText}>{template.isFavorite ? 'Favorite' : 'Not favorited'}</Text>
                    <Text style={styles.stateText}>
                      {template.isEnabledInPopup ? 'Shown in native popup' : 'Hidden from native popup'}
                    </Text>
                  </View>

                  <View style={styles.actionsRow}>
                    <Pressable
                      accessibilityLabel={`Edit ${template.title}`}
                      accessibilityRole="button"
                      disabled={isUpdating}
                      testID="template-management-edit-button"
                      onPress={() => {
                        onEditTemplate(template);
                      }}
                      style={({ pressed }) => [
                        styles.actionButton,
                        isUpdating ? styles.actionButtonDisabled : null,
                        pressed ? styles.actionButtonPressed : null,
                      ]}
                    >
                      <Text style={styles.actionButtonText}>Edit</Text>
                    </Pressable>
                    <Pressable
                      accessibilityLabel={`Duplicate ${template.title}`}
                      accessibilityRole="button"
                      disabled={isUpdating}
                      testID="template-management-duplicate-button"
                      onPress={() => {
                        onDuplicateTemplate(template);
                      }}
                      style={({ pressed }) => [
                        styles.actionButton,
                        isUpdating ? styles.actionButtonDisabled : null,
                        pressed ? styles.actionButtonPressed : null,
                      ]}
                    >
                      <Text style={styles.actionButtonText}>Duplicate</Text>
                    </Pressable>
                    <Pressable
                      accessibilityLabel={`${template.isFavorite ? 'Remove favorite' : 'Add favorite'} ${template.title}`}
                      accessibilityRole="button"
                      disabled={isUpdating}
                      testID="template-management-favorite-button"
                      onPress={() => {
                        onToggleFavorite(template);
                      }}
                      style={({ pressed }) => [
                        styles.actionButton,
                        template.isFavorite ? styles.favoriteButtonActive : null,
                        isUpdating ? styles.actionButtonDisabled : null,
                        pressed ? styles.actionButtonPressed : null,
                      ]}
                    >
                      <Text style={template.isFavorite ? styles.favoriteButtonTextActive : styles.actionButtonText}>
                        {template.isFavorite ? 'Remove favorite' : 'Add favorite'}
                      </Text>
                    </Pressable>
                    <Pressable
                      accessibilityLabel={`${
                        template.isEnabledInPopup ? 'Hide from popup' : 'Show in popup'
                      } ${template.title}`}
                      accessibilityRole="button"
                      disabled={isUpdating}
                      testID="template-management-popup-toggle-button"
                      onPress={() => {
                        onTogglePopupEnabled(template);
                      }}
                      style={({ pressed }) => [
                        styles.actionButton,
                        template.isEnabledInPopup ? styles.popupButtonActive : null,
                        isUpdating ? styles.actionButtonDisabled : null,
                        pressed ? styles.actionButtonPressed : null,
                      ]}
                    >
                      <Text style={template.isEnabledInPopup ? styles.popupButtonTextActive : styles.actionButtonText}>
                        {template.isEnabledInPopup ? 'Hide from popup' : 'Show in popup'}
                      </Text>
                    </Pressable>
                    <Pressable
                      accessibilityLabel={`Delete ${template.title}`}
                      accessibilityRole="button"
                      disabled={isUpdating}
                      testID="template-management-delete-button"
                      onPress={() => {
                        onRequestDeleteTemplate(template);
                      }}
                      style={({ pressed }) => [
                        styles.actionButton,
                        styles.deleteButton,
                        isUpdating ? styles.actionButtonDisabled : null,
                        pressed ? styles.actionButtonPressed : null,
                      ]}
                    >
                      <Text style={styles.deleteButtonText}>Delete</Text>
                    </Pressable>
                  </View>

                  {isPendingDelete ? (
                    <View style={styles.deleteConfirmationBox} testID="template-management-delete-confirmation">
                      <Text style={styles.deleteConfirmationTitle}>Delete this template?</Text>
                      <Text style={styles.deleteConfirmationText}>
                        This removes only the local template row. Selected text, prompts, and history are not deleted.
                      </Text>
                      <View style={styles.actionsRow}>
                        <Pressable
                          accessibilityLabel={`Cancel delete ${template.title}`}
                          accessibilityRole="button"
                          disabled={isUpdating}
                          onPress={onCancelDeleteTemplate}
                          testID="template-management-cancel-delete-button"
                          style={({ pressed }) => [
                            styles.actionButton,
                            isUpdating ? styles.actionButtonDisabled : null,
                            pressed ? styles.actionButtonPressed : null,
                          ]}
                        >
                          <Text style={styles.actionButtonText}>Cancel delete</Text>
                        </Pressable>
                        <Pressable
                          accessibilityLabel={`Confirm delete ${template.title}`}
                          accessibilityRole="button"
                          disabled={isUpdating}
                          testID="template-management-confirm-delete-button"
                          onPress={() => {
                            onConfirmDeleteTemplate(template);
                          }}
                          style={({ pressed }) => [
                            styles.actionButton,
                            styles.confirmDeleteButton,
                            isUpdating ? styles.actionButtonDisabled : null,
                            pressed ? styles.actionButtonPressed : null,
                          ]}
                        >
                          <Text style={styles.confirmDeleteButtonText}>Confirm delete</Text>
                        </Pressable>
                      </View>
                    </View>
                  ) : null}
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
  summaryText: {
    color: '#334155',
    fontSize: 13,
    fontWeight: '700',
    lineHeight: 18,
  },
  createButton: {
    alignSelf: 'flex-start',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    backgroundColor: '#2563eb',
  },
  createButtonText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '700',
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
    gap: 10,
  },
  templateCard: {
    gap: 10,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 14,
    padding: 12,
    backgroundColor: '#f8fafc',
  },
  templateHeader: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  templateTitleColumn: {
    flex: 1,
    gap: 4,
  },
  templateTitle: {
    color: '#0f172a',
    fontSize: 15,
    fontWeight: '700',
  },
  templateMeta: {
    color: '#64748b',
    fontSize: 12,
  },
  popupStatusBadge: {
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  popupStatusBadgeOn: {
    borderColor: '#2563eb',
    backgroundColor: '#eff6ff',
  },
  popupStatusBadgeOff: {
    borderColor: '#cbd5e1',
    backgroundColor: '#f1f5f9',
  },
  popupStatusBadgeTextOn: {
    color: '#1d4ed8',
    fontSize: 11,
    fontWeight: '700',
  },
  popupStatusBadgeTextOff: {
    color: '#475569',
    fontSize: 11,
    fontWeight: '700',
  },
  bodyPreview: {
    color: '#334155',
    fontSize: 14,
    lineHeight: 20,
  },
  stateRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  stateText: {
    color: '#64748b',
    fontSize: 12,
    fontWeight: '700',
  },
  actionsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  actionButton: {
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 9,
    backgroundColor: '#ffffff',
  },
  actionButtonDisabled: {
    opacity: 0.55,
  },
  actionButtonPressed: {
    opacity: 0.8,
  },
  actionButtonText: {
    color: '#334155',
    fontSize: 13,
    fontWeight: '700',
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
  deleteButton: {
    borderColor: '#fecaca',
    backgroundColor: '#fef2f2',
  },
  deleteButtonText: {
    color: '#b91c1c',
    fontSize: 13,
    fontWeight: '700',
  },
  deleteConfirmationBox: {
    gap: 8,
    borderWidth: 1,
    borderColor: '#fecaca',
    borderRadius: 12,
    padding: 10,
    backgroundColor: '#fff7ed',
  },
  deleteConfirmationTitle: {
    color: '#9f1239',
    fontSize: 14,
    fontWeight: '700',
  },
  deleteConfirmationText: {
    color: '#7f1d1d',
    fontSize: 13,
    lineHeight: 18,
  },
  confirmDeleteButton: {
    borderColor: '#dc2626',
    backgroundColor: '#dc2626',
  },
  confirmDeleteButtonText: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '700',
  },
});
