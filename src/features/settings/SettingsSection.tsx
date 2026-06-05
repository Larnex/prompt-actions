import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { AiHandoffTargetSetting } from '../storage';
import { getAiTargetStatusLabel, getSettingsSummary } from './settingsDisplay';

type SettingsSectionProps = {
  aiTargets: AiHandoffTargetSetting[];
  historyEnabled: boolean;
  isBusy?: boolean;
  loadError?: string | null;
  onCancelResetDefaultTemplates: () => void;
  onConfirmResetDefaultTemplates: () => void;
  onRefreshSettings: () => void;
  onRequestResetDefaultTemplates: () => void;
  onToggleAiTarget: (target: AiHandoffTargetSetting) => void;
  onToggleHistoryEnabled: () => void;
  resetDefaultTemplatesPending: boolean;
  settingsStatus: string | null;
};

export function SettingsSection({
  aiTargets,
  historyEnabled,
  isBusy = false,
  loadError = null,
  onCancelResetDefaultTemplates,
  onConfirmResetDefaultTemplates,
  onRefreshSettings,
  onRequestResetDefaultTemplates,
  onToggleAiTarget,
  onToggleHistoryEnabled,
  resetDefaultTemplatesPending,
  settingsStatus,
}: SettingsSectionProps) {
  return (
    <View style={styles.container} testID="settings-section-root">
      <View style={styles.header}>
        <View style={styles.titleColumn}>
          <Text style={styles.heading}>Settings</Text>
          <Text style={styles.helperText}>
            Settings stay local in SQLite. The native popup reads AI target toggles when available and falls back safely if settings cannot load.
          </Text>
          <Text style={styles.summaryText}>{getSettingsSummary(historyEnabled, aiTargets)}</Text>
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
          <Text style={styles.emptyText}>Local SQLite settings could not be opened. Use Refresh to try again. {loadError}</Text>
        </View>
      ) : null}

      <View style={styles.settingCard}>
        <View style={styles.settingTextColumn}>
          <Text style={styles.settingTitle}>History saving</Text>
          <Text style={styles.settingBody}>
            {historyEnabled
              ? 'Explicit Save to history actions can add local prompt history entries.'
              : 'Save to history is paused. Existing saved prompts remain visible until you delete or clear them.'}
          </Text>
        </View>
        <Pressable
          accessibilityRole="button"
          disabled={isBusy}
          onPress={onToggleHistoryEnabled}
          testID="settings-history-toggle-button"
          style={({ pressed }) => [
            styles.primaryButton,
            historyEnabled ? styles.enabledButton : styles.disabledButton,
            isBusy ? styles.buttonDisabled : null,
            pressed ? styles.buttonPressed : null,
          ]}
        >
          <Text style={historyEnabled ? styles.enabledButtonText : styles.disabledButtonText}>
            {historyEnabled ? 'Turn off' : 'Turn on'}
          </Text>
        </Pressable>
      </View>

      <View style={styles.settingCard}>
        <View style={styles.settingTextColumn}>
          <Text style={styles.settingTitle}>Default templates</Text>
          <Text style={styles.settingBody}>
            {resetDefaultTemplatesPending
              ? 'Confirm reset to restore bundled default templates. Custom templates, history, and settings will be kept.'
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

      <View style={styles.targetsSection}>
        <Text style={styles.subheading}>AI handoff targets</Text>
        <Text style={styles.helperText}>
          These local settings control which known AI targets the native popup can show when it reads settings successfully.
        </Text>
        {aiTargets.map((target) => (
          <View key={target.id} style={styles.settingCard} testID="settings-ai-target-row">
            <View style={styles.settingTextColumn}>
              <Text style={styles.settingTitle}>{target.label}</Text>
              <Text style={styles.settingBody}>
                {getAiTargetStatusLabel(target)} · {target.packageName ?? 'No package'} · {target.fallbackBehavior}
              </Text>
            </View>
            <Pressable
              accessibilityLabel={`${target.isEnabled ? 'Disable' : 'Enable'} ${target.label}`}
              accessibilityRole="button"
              disabled={isBusy}
              onPress={() => {
                onToggleAiTarget(target);
              }}
              testID="settings-ai-target-toggle-button"
              style={({ pressed }) => [
                styles.primaryButton,
                target.isEnabled ? styles.enabledButton : styles.disabledButton,
                isBusy ? styles.buttonDisabled : null,
                pressed ? styles.buttonPressed : null,
              ]}
            >
              <Text style={target.isEnabled ? styles.enabledButtonText : styles.disabledButtonText}>
                {target.isEnabled ? 'Disable' : 'Enable'}
              </Text>
            </Pressable>
          </View>
        ))}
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
  subheading: {
    color: '#0f172a',
    fontSize: 16,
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
  targetsSection: {
    gap: 10,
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
  primaryButton: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
  enabledButton: {
    borderColor: '#bfdbfe',
    backgroundColor: '#dbeafe',
  },
  enabledButtonText: {
    color: '#1d4ed8',
    fontSize: 13,
    fontWeight: '700',
  },
  disabledButton: {
    borderColor: '#cbd5e1',
    backgroundColor: '#ffffff',
  },
  disabledButtonText: {
    color: '#334155',
    fontSize: 13,
    fontWeight: '700',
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
