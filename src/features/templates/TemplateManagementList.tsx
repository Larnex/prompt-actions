import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Button, EmptyState, SearchField, colors, radii, spacing, typography } from '../../shared/ui';
import { getTemplateBodyPreview } from './templateBodyPreview';
import { getTemplateManagementListModel } from './templateManagementListModel';
import type { PromptTemplate } from './templateTypes';

const RESET_DEFAULTS_MENU_ITEM = {
  description: 'Restore bundled default prompt templates. Custom templates will be kept.',
  label: 'Reset bundled defaults',
} as const;

type TemplateManagementListProps = {
  templates: PromptTemplate[];
  onCancelResetDefaultTemplates: () => void;
  onConfirmResetDefaultTemplates: () => void;
  onCreateTemplate: () => void;
  onEditTemplate: (template: PromptTemplate) => void;
  onRequestResetDefaultTemplates: () => void;
  onTogglePopupEnabled: (template: PromptTemplate) => void;
  resetDefaultTemplatesPending?: boolean;
  updatingTemplateId?: string | null;
};

export function TemplateManagementList({
  templates,
  onCancelResetDefaultTemplates,
  onConfirmResetDefaultTemplates,
  onCreateTemplate,
  onEditTemplate,
  onRequestResetDefaultTemplates,
  onTogglePopupEnabled,
  resetDefaultTemplatesPending = false,
  updatingTemplateId = null,
}: TemplateManagementListProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [isOverflowMenuOpen, setIsOverflowMenuOpen] = useState(false);

  const listModel = useMemo(
    () => getTemplateManagementListModel(templates, searchQuery),
    [searchQuery, templates],
  );

  const isUpdating = updatingTemplateId !== null;

  function handleToggleOverflowMenu() {
    setIsOverflowMenuOpen((isOpen) => !isOpen);
  }

  function handleRequestResetDefaultTemplates() {
    setIsOverflowMenuOpen(false);
    onRequestResetDefaultTemplates();
  }

  return (
    <View style={styles.container} testID="template-management-root">
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <View style={styles.titleColumn}>
            <Text style={styles.heading}>Templates</Text>
            <Text style={styles.helperText}>
              Search local prompt templates, edit them, and choose what appears in the selected-text popup.
            </Text>
          </View>
          <View style={styles.headerActions}>
            <Pressable
              accessibilityLabel="Templates menu"
              accessibilityRole="button"
              accessibilityState={{ expanded: isOverflowMenuOpen }}
              disabled={isUpdating}
              onPress={handleToggleOverflowMenu}
              style={({ pressed }) => [
                styles.overflowButton,
                isUpdating ? styles.disabled : null,
                pressed ? styles.pressed : null,
              ]}
              testID="template-management-overflow-menu-button"
            >
              <Text style={styles.overflowButtonText}>⋯</Text>
            </Pressable>
            <Button
              disabled={isUpdating}
              label="+ New template"
              onPress={onCreateTemplate}
              testID="template-management-create-button"
            />
          </View>
        </View>
        <Text style={styles.summaryText}>
          {listModel.totalTemplateCount} templates · {listModel.popupEnabledCount} shown in popup
        </Text>
      </View>

      {isOverflowMenuOpen ? (
        <TemplateOverflowMenu
          disabled={isUpdating}
          onRequestResetDefaultTemplates={handleRequestResetDefaultTemplates}
        />
      ) : null}

      {resetDefaultTemplatesPending ? (
        <View style={styles.resetConfirmation} testID="template-management-reset-defaults-confirmation">
          <Text style={styles.resetConfirmationTitle}>Restore bundled defaults?</Text>
          <Text style={styles.resetConfirmationText}>
            Missing bundled default templates will be restored locally. Custom templates are kept.
          </Text>
          <View style={styles.resetConfirmationActions}>
            <Button
              disabled={isUpdating}
              label="Cancel"
              onPress={onCancelResetDefaultTemplates}
              testID="template-management-reset-defaults-cancel-button"
              tone="secondary"
            />
            <Button
              disabled={isUpdating}
              label="Confirm reset"
              onPress={onConfirmResetDefaultTemplates}
              testID="template-management-reset-defaults-confirm-button"
            />
          </View>
        </View>
      ) : null}

      <SearchField
        label="Search templates"
        onChangeText={setSearchQuery}
        placeholder="Search templates"
        testID="template-management-search-input"
        value={searchQuery}
      />

      {listModel.isEmpty ? (
        <EmptyState
          body="Create a reusable prompt template, or use Templates menu > Reset bundled defaults to restore bundled templates."
          title="No templates yet"
        />
      ) : null}

      {listModel.hasNoSearchResults ? (
        <EmptyState
          body="Try a different search, or clear the search field to show every local template."
          title="No templates found"
        />
      ) : null}

      {listModel.filteredTemplates.length > 0 ? (
        <View style={styles.rowList} testID="template-management-list">
          {listModel.filteredTemplates.map((template) => (
            <TemplateCompactRow
              disabled={isUpdating}
              key={template.id}
              onEditTemplate={onEditTemplate}
              onTogglePopupEnabled={onTogglePopupEnabled}
              template={template}
            />
          ))}
        </View>
      ) : null}
    </View>
  );
}

type TemplateCompactRowProps = {
  disabled: boolean;
  onEditTemplate: (template: PromptTemplate) => void;
  onTogglePopupEnabled: (template: PromptTemplate) => void;
  template: PromptTemplate;
};

type TemplateOverflowMenuProps = {
  disabled: boolean;
  onRequestResetDefaultTemplates: () => void;
};

function TemplateOverflowMenu({ disabled, onRequestResetDefaultTemplates }: TemplateOverflowMenuProps) {
  return (
    <View style={styles.overflowMenu} testID="template-management-overflow-menu">
      <Pressable
        accessibilityRole="menuitem"
        disabled={disabled}
        onPress={onRequestResetDefaultTemplates}
        style={({ pressed }) => [
          styles.overflowMenuItem,
          disabled ? styles.disabled : null,
          pressed ? styles.pressed : null,
        ]}
        testID="template-management-reset-defaults-menu-item"
      >
        <Text style={styles.overflowMenuItemTitle}>{RESET_DEFAULTS_MENU_ITEM.label}</Text>
        <Text style={styles.overflowMenuItemText}>{RESET_DEFAULTS_MENU_ITEM.description}</Text>
      </Pressable>
    </View>
  );
}

function TemplateCompactRow({
  disabled,
  onEditTemplate,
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
  headerActions: {
    alignItems: 'flex-end',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    justifyContent: 'flex-end',
  },
  overflowButton: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.borderStrong,
    borderRadius: radii.pill,
    borderWidth: 1,
    justifyContent: 'center',
    minHeight: 46,
    minWidth: 46,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  overflowButtonText: {
    color: colors.primaryDark,
    fontSize: 22,
    fontWeight: '900',
    lineHeight: 22,
  },
  overflowMenu: {
    alignSelf: 'flex-end',
    backgroundColor: colors.surface,
    borderColor: colors.borderStrong,
    borderRadius: radii.md,
    borderWidth: 1,
    maxWidth: 340,
    padding: spacing.xs,
  },
  overflowMenuItem: {
    borderRadius: radii.sm,
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  overflowMenuItemTitle: {
    color: colors.text,
    fontSize: typography.body,
    fontWeight: '800',
  },
  overflowMenuItemText: {
    color: colors.textMuted,
    fontSize: typography.small,
    lineHeight: 18,
  },
  resetConfirmation: {
    backgroundColor: '#eff6ff',
    borderColor: '#bfdbfe',
    borderRadius: radii.md,
    borderWidth: 1,
    gap: spacing.sm,
    padding: spacing.md,
  },
  resetConfirmationTitle: {
    color: colors.text,
    fontSize: typography.subheading,
    fontWeight: '800',
  },
  resetConfirmationText: {
    color: colors.textMuted,
    fontSize: typography.body,
    lineHeight: 20,
  },
  resetConfirmationActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  rowList: {
    gap: spacing.sm,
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
