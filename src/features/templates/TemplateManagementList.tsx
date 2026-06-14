import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Button, EmptyState, SearchField, radii, spacing, typography } from '../../shared/ui';
import { getTemplateBodyPreview } from './templateBodyPreview';
import { getTemplateManagementListModel } from './templateManagementListModel';
import type { PromptTemplate } from './templateTypes';

const RESET_DEFAULTS_MENU_ITEM = {
  description: 'Restore bundled default prompt templates. Custom templates will be kept.',
  label: 'Reset bundled defaults',
} as const;

const homeColors = {
  glassPanel: 'rgba(49, 48, 48, 0.42)',
  glassCard: 'rgba(252, 249, 248, 0.06)',
  glassInput: 'rgba(255, 255, 255, 0.08)',
  glassBorder: 'rgba(255, 255, 255, 0.11)',
  text: '#fcf9f8',
  textMuted: '#c8c6c2',
  textSubtle: '#94928f',
  primarySoft: '#ffb595',
} as const;

type TemplateManagementListProps = {
  templates: PromptTemplate[];
  onCancelResetDefaultTemplates: () => void;
  onConfirmResetDefaultTemplates: () => void;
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
      <Pressable
        accessibilityLabel="Templates menu"
        accessibilityRole="button"
        accessibilityState={{ expanded: isOverflowMenuOpen }}
        disabled={isUpdating}
        onPress={handleToggleOverflowMenu}
        style={({ pressed }) => [
          styles.overflowMenuButton,
          isUpdating ? styles.disabled : null,
          pressed ? styles.pressed : null,
        ]}
        testID="template-management-overflow-menu-button"
      >
        <MaterialIcons color={homeColors.textMuted} name="more-vert" size={24} />
      </Pressable>

      {isOverflowMenuOpen ? (
        <TemplateOverflowMenu
          disabled={isUpdating}
          onRequestResetDefaultTemplates={handleRequestResetDefaultTemplates}
        />
      ) : null}

      <View style={styles.hero}>
        <Text style={styles.heading}>Prompt Actions</Text>
        <Text style={styles.helperText}>Reusable templates for selected text.</Text>
        <Text style={styles.summaryText}>
          {listModel.totalTemplateCount} templates · {listModel.popupEnabledCount} shown in popup
        </Text>
      </View>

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

      <View style={styles.searchShell}>
        <MaterialIcons color={homeColors.textSubtle} name="search" size={24} style={styles.searchIcon} />
        <SearchField
          label="Search templates"
          onChangeText={setSearchQuery}
          placeholder="Find a template..."
          placeholderTextColor={homeColors.textSubtle}
          style={styles.searchField}
          testID="template-management-search-input"
          value={searchQuery}
        />
      </View>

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
        <Text numberOfLines={2} style={styles.bodyPreview}>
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
        <MaterialIcons
          color={template.isEnabledInPopup ? homeColors.primarySoft : homeColors.textSubtle}
          name="open-in-new"
          size={24}
        />
      </Pressable>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.xxl,
    paddingBottom: 92,
    position: 'relative',
  },
  overflowMenuButton: {
    alignItems: 'center',
    alignSelf: 'flex-end',
    backgroundColor: homeColors.glassPanel,
    borderColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: radii.pill,
    borderWidth: 1,
    height: 42,
    justifyContent: 'center',
    width: 42,
  },
  hero: {
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  heading: {
    color: homeColors.text,
    fontSize: 46,
    fontWeight: '900',
    letterSpacing: -1.1,
    lineHeight: 54,
  },
  helperText: {
    color: homeColors.textMuted,
    fontSize: 16,
    lineHeight: 24,
  },
  summaryText: {
    color: homeColors.textSubtle,
    fontSize: typography.small,
    fontWeight: '700',
    letterSpacing: 0.4,
    textTransform: 'uppercase',
  },
  overflowMenu: {
    alignSelf: 'flex-end',
    backgroundColor: homeColors.glassPanel,
    borderColor: homeColors.glassBorder,
    borderRadius: radii.md,
    borderWidth: 1,
    maxWidth: 340,
    padding: spacing.xs,
    shadowColor: '#000000',
    shadowOffset: { height: 10, width: 0 },
    shadowOpacity: 0.24,
    shadowRadius: 24,
  },
  overflowMenuItem: {
    borderRadius: radii.sm,
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  overflowMenuItemTitle: {
    color: homeColors.text,
    fontSize: typography.body,
    fontWeight: '800',
  },
  overflowMenuItemText: {
    color: homeColors.textMuted,
    fontSize: typography.small,
    lineHeight: 18,
  },
  resetConfirmation: {
    backgroundColor: homeColors.glassCard,
    borderColor: homeColors.glassBorder,
    borderRadius: radii.md,
    borderWidth: 1,
    gap: spacing.sm,
    padding: spacing.md,
  },
  resetConfirmationTitle: {
    color: homeColors.text,
    fontSize: typography.subheading,
    fontWeight: '800',
  },
  resetConfirmationText: {
    color: homeColors.textMuted,
    fontSize: typography.body,
    lineHeight: 20,
  },
  resetConfirmationActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  searchShell: {
    alignItems: 'center',
    backgroundColor: homeColors.glassInput,
    borderRadius: radii.md,
    flexDirection: 'row',
    minHeight: 56,
    paddingLeft: spacing.xl,
  },
  searchIcon: {
    marginRight: spacing.sm,
  },
  searchField: {
    backgroundColor: 'transparent',
    borderColor: 'transparent',
    borderWidth: 0,
    color: homeColors.text,
    flex: 1,
    fontSize: 16,
    minHeight: 56,
    paddingHorizontal: 0,
    paddingRight: spacing.xl,
  },
  rowList: {
    gap: spacing.md,
  },
  templateRow: {
    alignItems: 'flex-start',
    backgroundColor: homeColors.glassCard,
    borderColor: homeColors.glassBorder,
    borderRadius: radii.md,
    borderWidth: 1,
    flexDirection: 'row',
    gap: spacing.md,
    minHeight: 116,
    padding: spacing.xl,
    shadowColor: '#000000',
    shadowOffset: { height: 4, width: 0 },
    shadowOpacity: 0.12,
    shadowRadius: 18,
  },
  disabled: {
    opacity: 0.55,
  },
  pressed: {
    opacity: 0.78,
    transform: [{ scale: 0.99 }],
  },
  rowTextColumn: {
    flex: 1,
    gap: spacing.sm,
    minWidth: 0,
  },
  templateTitle: {
    color: homeColors.text,
    fontSize: 27,
    fontWeight: '800',
    letterSpacing: -0.2,
    lineHeight: 34,
  },
  bodyPreview: {
    color: homeColors.textMuted,
    fontSize: 16,
    lineHeight: 24,
  },
  popupToggle: {
    alignItems: 'center',
    borderRadius: radii.pill,
    height: 42,
    justifyContent: 'center',
    width: 42,
  },
  popupToggleOn: {
    backgroundColor: 'rgba(255, 181, 149, 0.14)',
  },
});
