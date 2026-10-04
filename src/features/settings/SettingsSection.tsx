import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, radii, spacing, typography } from '../../shared/ui';

type SettingsSectionProps = {
  isBusy?: boolean;
  loadError?: string | null;
  onCancelResetDefaultTemplates: () => void;
  onConfirmResetDefaultTemplates: () => void;
  onRefreshSettings: () => void;
  onRequestResetDefaultTemplates: () => void;
  resetDefaultTemplatesPending: boolean;
  settingsStatus: string | null;
};

export function SettingsSection({
  isBusy = false,
  loadError = null,
  onCancelResetDefaultTemplates,
  onConfirmResetDefaultTemplates,
  onRefreshSettings,
  onRequestResetDefaultTemplates,
  resetDefaultTemplatesPending,
  settingsStatus,
}: SettingsSectionProps) {
  return (
    <View style={styles.container} testID="settings-section-root">
      <View style={styles.header}>
        <View style={styles.titleColumn}>
          <Text style={styles.heading}>Settings</Text>
          <Text style={styles.helperText}>
            Settings stay local on this device. Recover bundled default templates.
          </Text>
        </View>
        <Pressable
          accessibilityRole="button"
          disabled={isBusy}
          onPress={onRefreshSettings}
          testID="settings-refresh-button"
          style={({ pressed }) => [
            styles.secondaryButton,
            isBusy ? styles.buttonDisabled : null,
            pressed ? styles.buttonPressed : null,
          ]}
        >
          <Text style={styles.secondaryButtonText}>Refresh</Text>
        </Pressable>
      </View>

      {loadError ? (
        <View style={styles.errorBox}>
          <Text style={styles.emptyTitle}>Settings are unavailable</Text>
          <Text style={styles.emptyText}>Local settings could not be opened. Use Refresh to try again. {loadError}</Text>
        </View>
      ) : null}

      <View style={styles.settingCard}>
        <View style={styles.settingTextColumn}>
          <Text style={styles.settingTitle}>Default templates</Text>
          <Text style={styles.settingBody}>
            {resetDefaultTemplatesPending
              ? 'Confirm reset to restore bundled default templates. Custom templates and settings will be kept.'
              : 'Restore bundled default templates if defaults were edited or deleted. Custom templates are kept.'}
          </Text>
        </View>
        {resetDefaultTemplatesPending ? (
          <View style={styles.buttonRow}>
            <Pressable
              accessibilityRole="button"
              disabled={isBusy}
              onPress={onCancelResetDefaultTemplates}
              testID="settings-reset-default-templates-cancel-button"
              style={({ pressed }) => [
                styles.secondaryButton,
                isBusy ? styles.buttonDisabled : null,
                pressed ? styles.buttonPressed : null,
              ]}
            >
              <Text style={styles.secondaryButtonText}>Cancel</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              disabled={isBusy}
              onPress={onConfirmResetDefaultTemplates}
              testID="settings-reset-default-templates-confirm-button"
              style={({ pressed }) => [
                styles.dangerButton,
                isBusy ? styles.buttonDisabled : null,
                pressed ? styles.buttonPressed : null,
              ]}
            >
              <Text style={styles.dangerButtonText}>Confirm reset</Text>
            </Pressable>
          </View>
        ) : (
          <Pressable
            accessibilityRole="button"
            disabled={isBusy}
            onPress={onRequestResetDefaultTemplates}
            testID="settings-reset-default-templates-button"
            style={({ pressed }) => [
              styles.secondaryButton,
              isBusy ? styles.buttonDisabled : null,
              pressed ? styles.buttonPressed : null,
            ]}
          >
            <Text style={styles.secondaryButtonText}>Reset defaults</Text>
          </Pressable>
        )}
      </View>

      {settingsStatus ? <Text style={styles.statusText}>{settingsStatus}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.lg,
  },
  header: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
    justifyContent: 'space-between',
  },
  titleColumn: {
    flex: 1,
    gap: spacing.xs,
    minWidth: 220,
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
  errorBox: {
    backgroundColor: colors.dangerSurface,
    borderColor: colors.dangerBorder,
    borderRadius: radii.md,
    borderWidth: 1,
    padding: spacing.md,
  },
  settingCard: {
    alignItems: 'center',
    backgroundColor: colors.glassCard,
    borderColor: colors.glassBorder,
    borderRadius: radii.md,
    borderWidth: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
    justifyContent: 'space-between',
    padding: spacing.md,
  },
  settingTextColumn: {
    flex: 1,
    gap: spacing.xs,
    minWidth: 220,
  },
  settingTitle: {
    color: colors.text,
    fontSize: typography.bodyMd,
    fontWeight: '800',
  },
  settingBody: {
    color: colors.textMuted,
    fontSize: typography.bodySm,
    lineHeight: typography.bodySmLineHeight,
  },
  secondaryButton: {
    alignItems: 'center',
    backgroundColor: colors.glassInput,
    borderColor: colors.glassBorder,
    borderRadius: radii.md,
    borderWidth: 1,
    paddingHorizontal: spacing.md,
    justifyContent: 'center',
    minHeight: 44,
  },
  secondaryButtonText: {
    color: colors.text,
    fontSize: typography.bodySm,
    fontWeight: '800',
  },
  dangerButton: {
    alignItems: 'center',
    backgroundColor: colors.dangerSurface,
    borderColor: colors.dangerBorder,
    borderRadius: radii.md,
    borderWidth: 1,
    paddingHorizontal: spacing.md,
    justifyContent: 'center',
    minHeight: 44,
  },
  dangerButtonText: {
    color: colors.danger,
    fontSize: typography.bodySm,
    fontWeight: '800',
  },
  buttonRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  buttonDisabled: {
    opacity: 0.55,
  },
  buttonPressed: {
    opacity: 0.8,
  },
  statusText: {
    color: colors.textMuted,
    fontSize: typography.bodySm,
    lineHeight: typography.bodySmLineHeight,
  },
});
