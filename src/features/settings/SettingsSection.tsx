import { Pressable, StyleSheet, Text, View } from 'react-native';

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
    gap: 14,
  },
  header: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  titleColumn: {
    flex: 1,
    gap: 4,
    minWidth: 220,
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
  errorBox: {
    borderWidth: 1,
    borderColor: '#fecaca',
    borderRadius: 12,
    padding: 12,
    backgroundColor: '#fef2f2',
  },
  settingCard: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 14,
    padding: 12,
    backgroundColor: '#f8fafc',
  },
  settingTextColumn: {
    flex: 1,
    gap: 4,
    minWidth: 220,
  },
  settingTitle: {
    color: '#0f172a',
    fontSize: 15,
    fontWeight: '700',
  },
  settingBody: {
    color: '#475569',
    fontSize: 13,
    lineHeight: 18,
  },
  secondaryButton: {
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 9,
    backgroundColor: '#ffffff',
  },
  secondaryButtonText: {
    color: '#334155',
    fontSize: 13,
    fontWeight: '700',
  },
  dangerButton: {
    borderWidth: 1,
    borderColor: '#fecaca',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 9,
    backgroundColor: '#fef2f2',
  },
  dangerButtonText: {
    color: '#b91c1c',
    fontSize: 13,
    fontWeight: '700',
  },
  buttonRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  buttonDisabled: {
    opacity: 0.55,
  },
  buttonPressed: {
    opacity: 0.8,
  },
  statusText: {
    color: '#475569',
    fontSize: 14,
    lineHeight: 20,
  },
});
