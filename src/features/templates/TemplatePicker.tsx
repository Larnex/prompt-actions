import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { colors, radii, spacing, typography } from '../../shared/ui';
import { filterTemplates } from './templateFilters';
import { groupTemplatesByPopupVisibility } from './templateGrouping';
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
    const filteredTemplates = filterTemplates(templates, searchQuery);

    return groupTemplatesByPopupVisibility(filteredTemplates);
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
        <View key={group.key} style={styles.visibilityGroup}>
          <Text style={styles.visibilityTitle}>{group.title}</Text>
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
    gap: spacing.lg,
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
  searchInput: {
    backgroundColor: colors.glassInput,
    borderColor: colors.glassBorder,
    borderRadius: radii.md,
    borderWidth: 1,
    color: colors.text,
    fontSize: typography.bodyMd,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  noticeBox: {
    backgroundColor: colors.warningSurface,
    borderColor: colors.warningBorder,
    borderRadius: radii.md,
    borderWidth: 1,
    padding: spacing.md,
  },
  noticeText: {
    color: colors.warningText,
    fontSize: typography.bodySm,
    lineHeight: typography.bodySmLineHeight,
  },
  emptyBox: {
    backgroundColor: colors.glassCard,
    borderColor: colors.glassBorder,
    borderRadius: radii.md,
    borderWidth: 1,
    padding: spacing.md,
  },
  emptyTitle: {
    color: colors.text,
    fontSize: typography.bodyMd,
    fontWeight: '800',
    marginBottom: spacing.xs,
  },
  emptyText: {
    color: colors.textMuted,
    fontSize: typography.bodySm,
    lineHeight: typography.bodySmLineHeight,
  },
  visibilityGroup: {
    gap: spacing.sm,
  },
  visibilityTitle: {
    color: colors.textSubtle,
    fontSize: typography.labelCaps,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  templateList: {
    gap: spacing.sm,
  },
  templateRow: {
    alignItems: 'stretch',
    flexDirection: 'row',
    gap: spacing.sm,
  },
  templateButton: {
    backgroundColor: colors.glassCard,
    borderColor: colors.glassBorder,
    borderRadius: radii.md,
    borderWidth: 1,
    flex: 1,
    padding: spacing.md,
  },
  templateButtonDisabledForPopup: {
    opacity: 0.72,
  },
  templateButtonPressed: {
    backgroundColor: colors.glassInput,
    borderColor: colors.primarySoft,
  },
  templateTitle: {
    color: colors.text,
    fontSize: typography.bodyMd,
    fontWeight: '700',
  },
  templateMeta: {
    color: colors.textSubtle,
    fontSize: typography.labelCaps,
    marginTop: spacing.xs,
  },
  templateActions: {
    gap: 6,
    width: 92,
  },
  smallActionButtonDisabled: {
    opacity: 0.55,
  },
  popupToggleButton: {
    alignItems: 'center',
    backgroundColor: colors.glassInput,
    borderColor: colors.glassBorder,
    borderRadius: radii.md,
    borderWidth: 1,
    justifyContent: 'center',
    minHeight: 42,
    paddingHorizontal: 6,
  },
  popupToggleButtonActive: {
    backgroundColor: 'rgba(255, 181, 149, 0.14)',
    borderColor: colors.primarySoft,
  },
  popupToggleButtonText: {
    color: colors.textMuted,
    fontSize: 11,
    fontWeight: '700',
    textAlign: 'center',
  },
  popupToggleButtonTextActive: {
    color: colors.primarySoft,
    fontSize: 11,
    fontWeight: '700',
    textAlign: 'center',
  },
});
