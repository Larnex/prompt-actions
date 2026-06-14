import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import {
  Button,
  EmptyState,
  SearchField,
  colors,
  controls,
  layout,
  opacity,
  radii,
  scale,
  shadows,
  spacing,
  typography,
} from '../../shared/ui';
import { getTemplateBodyPreview } from './templateBodyPreview';
import { getTemplateManagementListModel } from './templateManagementListModel';
import type { PromptTemplate } from './templateTypes';

const SETTINGS_MENU_ITEM = {
  description: 'Open local-first recovery and app status.',
  label: 'Settings',
} as const;

const RESET_DEFAULTS_MENU_ITEM = {
  description: 'Restore bundled default prompt templates. Custom templates will be kept.',
  label: 'Reset bundled defaults',
} as const;

type TemplateManagementListProps = {
  templates: PromptTemplate[];
  onCancelResetDefaultTemplates: () => void;
  onConfirmResetDefaultTemplates: () => void;
  onEditTemplate: (template: PromptTemplate) => void;
  onOpenSettings: () => void;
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
  onOpenSettings,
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

  function handleOpenSettings() {
    setIsOverflowMenuOpen(false);
    onOpenSettings();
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
        <MaterialIcons color={colors.textMuted} name="more-vert" size={controls.iconMd} />
      </Pressable>

      {isOverflowMenuOpen ? (
        <TemplateOverflowMenu
          disabled={isUpdating}
          onOpenSettings={handleOpenSettings}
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
        <MaterialIcons color={colors.textSubtle} name="search" size={controls.iconMd} style={styles.searchIcon} />
        <SearchField
          label="Search templates"
          onChangeText={setSearchQuery}
          placeholder="Find a template..."
          placeholderTextColor={colors.textSubtle}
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
  onOpenSettings: () => void;
  onRequestResetDefaultTemplates: () => void;
};

function TemplateOverflowMenu({ disabled, onOpenSettings, onRequestResetDefaultTemplates }: TemplateOverflowMenuProps) {
  return (
    <View style={styles.overflowMenu} testID="template-management-overflow-menu">
      <TemplateOverflowMenuItem
        description={SETTINGS_MENU_ITEM.description}
        disabled={disabled}
        label={SETTINGS_MENU_ITEM.label}
        onPress={onOpenSettings}
        testID="template-management-settings-menu-item"
      />
      <TemplateOverflowMenuItem
        description={RESET_DEFAULTS_MENU_ITEM.description}
        disabled={disabled}
        label={RESET_DEFAULTS_MENU_ITEM.label}
        onPress={onRequestResetDefaultTemplates}
        testID="template-management-reset-defaults-menu-item"
      />
    </View>
  );
}

type TemplateOverflowMenuItemProps = {
  description: string;
  disabled: boolean;
  label: string;
  onPress: () => void;
  testID: string;
};

function TemplateOverflowMenuItem({
  description,
  disabled,
  label,
  onPress,
  testID,
}: TemplateOverflowMenuItemProps) {
  return (
    <Pressable
      accessibilityRole="menuitem"
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.overflowMenuItem,
        disabled ? styles.disabled : null,
        pressed ? styles.pressed : null,
      ]}
      testID={testID}
    >
      <Text style={styles.overflowMenuItemTitle}>{label}</Text>
      <Text style={styles.overflowMenuItemText}>{description}</Text>
    </Pressable>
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
        <Text style={styles.templateTitle}>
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
        <View style={[styles.popupToggleThumb, template.isEnabledInPopup ? styles.popupToggleThumbOn : null]} />
      </Pressable>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.xxl,
    paddingBottom: spacing.listBottomPadding,
    position: 'relative',
  },
  overflowMenuButton: {
    alignItems: 'center',
    backgroundColor: colors.glassPanel,
    borderColor: colors.glassBorderSubtle,
    borderRadius: radii.pill,
    borderWidth: 1,
    height: controls.overflowMenuButton,
    justifyContent: 'center',
    position: 'absolute',
    right: 0,
    top: 0,
    width: controls.overflowMenuButton,
    zIndex: layout.overlayControlZIndex,
  },
  hero: {
    gap: spacing.sm,
    marginTop: layout.homeHeroTopOffset,
  },
  heading: {
    color: colors.text,
    fontSize: typography.display,
    fontWeight: '700',
    letterSpacing: -0.96,
    lineHeight: typography.displayLineHeight,
  },
  helperText: {
    color: colors.textMuted,
    fontSize: typography.bodyMd,
    lineHeight: typography.bodyMdLineHeight,
  },
  summaryText: {
    color: colors.textSubtle,
    fontSize: typography.labelCaps,
    fontWeight: '700',
    letterSpacing: 0.4,
    textTransform: 'uppercase',
  },
  overflowMenu: {
    backgroundColor: colors.glassPanel,
    borderColor: colors.glassBorder,
    borderRadius: radii.md,
    borderWidth: 1,
    maxWidth: 340,
    padding: spacing.xs,
    position: 'absolute',
    right: 0,
    shadowColor: shadows.menu.color,
    shadowOffset: shadows.menu.offset,
    shadowOpacity: shadows.menu.opacity,
    shadowRadius: shadows.menu.radius,
    top: layout.overflowMenuTopOffset,
    zIndex: layout.overflowMenuZIndex,
  },
  overflowMenuItem: {
    borderRadius: radii.sm,
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  overflowMenuItemTitle: {
    color: colors.text,
    fontSize: typography.bodySm,
    fontWeight: '800',
  },
  overflowMenuItemText: {
    color: colors.textMuted,
    fontSize: typography.labelCaps,
    lineHeight: 18,
  },
  resetConfirmation: {
    backgroundColor: colors.glassCard,
    borderColor: colors.glassBorder,
    borderRadius: radii.md,
    borderWidth: 1,
    gap: spacing.sm,
    padding: spacing.md,
  },
  resetConfirmationTitle: {
    color: colors.text,
    fontSize: typography.panelTitle,
    fontWeight: '800',
  },
  resetConfirmationText: {
    color: colors.textMuted,
    fontSize: typography.bodySm,
    lineHeight: 20,
  },
  resetConfirmationActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  searchShell: {
    alignItems: 'center',
    backgroundColor: colors.glassInput,
    borderColor: colors.glassBorder,
    borderRadius: radii.md,
    borderWidth: 1,
    flexDirection: 'row',
    minHeight: controls.searchHeight,
    paddingLeft: spacing.lg,
  },
  searchIcon: {
    marginRight: spacing.sm,
  },
  searchField: {
    backgroundColor: 'transparent',
    borderColor: 'transparent',
    borderWidth: 0,
    color: colors.text,
    flex: 1,
    fontSize: typography.bodyMd,
    minHeight: controls.searchHeight,
    paddingHorizontal: 0,
    paddingRight: spacing.xl,
  },
  rowList: {
    gap: spacing.lg,
  },
  templateRow: {
    alignItems: 'flex-start',
    backgroundColor: colors.glassCard,
    borderColor: colors.glassBorder,
    borderRadius: radii.md,
    borderWidth: 1,
    flexDirection: 'row',
    gap: spacing.md,
    minHeight: controls.templateRowMinHeight,
    padding: spacing.xl,
    shadowColor: shadows.templateRow.color,
    shadowOffset: shadows.templateRow.offset,
    shadowOpacity: shadows.templateRow.opacity,
    shadowRadius: shadows.templateRow.radius,
  },
  disabled: {
    opacity: opacity.disabled,
  },
  pressed: {
    opacity: opacity.pressed,
    transform: [{ scale: scale.pressed }],
  },
  rowTextColumn: {
    flex: 1,
    gap: spacing.sm,
    minWidth: 0,
  },
  templateTitle: {
    color: colors.text,
    fontSize: typography.cardTitle,
    fontWeight: '600',
    letterSpacing: 0,
    lineHeight: typography.cardTitleLineHeight,
  },
  bodyPreview: {
    color: colors.textMuted,
    fontSize: typography.bodyMd,
    lineHeight: typography.bodyMdLineHeight,
  },
  popupToggle: {
    alignItems: 'center',
    backgroundColor: colors.glassInput,
    borderColor: colors.glassBorder,
    borderRadius: radii.pill,
    borderWidth: 1,
    height: 28,
    justifyContent: 'center',
    paddingHorizontal: 3,
    width: 50,
  },
  popupToggleOn: {
    alignItems: 'flex-end',
    backgroundColor: colors.primarySoftWash,
    borderColor: colors.primarySoft,
  },
  popupToggleThumb: {
    backgroundColor: colors.textSubtle,
    borderRadius: radii.pill,
    height: 20,
    width: 20,
  },
  popupToggleThumbOn: {
    backgroundColor: colors.primarySoft,
  },
});
