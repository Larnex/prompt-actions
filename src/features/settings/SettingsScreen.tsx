import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { LinearGradient } from 'expo-linear-gradient';
import { type ComponentProps, useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import {
  DEFAULT_AI_HANDOFF_TARGET_AVAILABILITY,
  detectAiHandoffTargetAvailability,
  type AiHandoffTargetAvailability,
} from '../native/aiHandoffTargetAvailability';
import {
  DEFAULT_AI_HANDOFF_TARGET_SETTINGS,
  getAppSettings,
  resetDefaultStoredTemplates,
  setAiHandoffTargetEnabled,
  type AiHandoffTargetSetting,
} from '../storage';
import { AppHeader, Card, ScreenContainer, colors, controls, radii, spacing, typography } from '../../shared/ui';

type SettingsCardContent = {
  body: string;
  eyebrow: string;
  testID: string;
  title: string;
};

type SettingsScreenProps = {
  contentContainerStyle: ComponentProps<typeof ScrollView>['contentContainerStyle'];
  onBack: () => void;
};

const SETTINGS_CARDS: SettingsCardContent[] = [
  {
    body: 'Prompt templates are stored locally for the management app and selected-text popup. Nothing is sent to an external AI app from Settings.',
    eyebrow: 'Local-first',
    testID: 'settings-local-first-card',
    title: 'Templates stay on this device',
  },
];

const FALLBACK_APP_SETTINGS = {
  aiTargets: DEFAULT_AI_HANDOFF_TARGET_SETTINGS,
};

const RESET_DEFAULT_TEMPLATES_SUCCESS_MESSAGE =
  'Bundled default templates restored locally. Custom templates were kept.';

export function SettingsScreen({ contentContainerStyle, onBack }: SettingsScreenProps) {
  const [aiTargets, setAiTargets] = useState<AiHandoffTargetSetting[]>(
    DEFAULT_AI_HANDOFF_TARGET_SETTINGS,
  );
  const [targetAvailability, setTargetAvailability] = useState<AiHandoffTargetAvailability>(
    DEFAULT_AI_HANDOFF_TARGET_AVAILABILITY,
  );
  const [isResetDefaultTemplatesPending, setIsResetDefaultTemplatesPending] = useState(false);
  const [isResettingDefaultTemplates, setIsResettingDefaultTemplates] = useState(false);
  const [resetDefaultTemplatesStatus, setResetDefaultTemplatesStatus] = useState<string | null>(null);

  useEffect(() => {
    let isActive = true;

    async function loadSettings(): Promise<void> {
      const [settings, availability] = await Promise.all([
        getAppSettings().catch(() => FALLBACK_APP_SETTINGS),
        detectAiHandoffTargetAvailability(),
      ]);

      if (!isActive) {
        return;
      }

      setAiTargets(settings.aiTargets);
      setTargetAvailability(availability);
    }

    void loadSettings();

    return () => {
      isActive = false;
    };
  }, []);

  function requestResetDefaultTemplates(): void {
    setIsResetDefaultTemplatesPending(true);
    setResetDefaultTemplatesStatus(null);
  }

  function cancelResetDefaultTemplates(): void {
    setIsResetDefaultTemplatesPending(false);
    setResetDefaultTemplatesStatus('Reset default templates canceled.');
  }

  async function confirmResetDefaultTemplates(): Promise<void> {
    if (!isResetDefaultTemplatesPending || isResettingDefaultTemplates) {
      return;
    }

    setIsResettingDefaultTemplates(true);
    setResetDefaultTemplatesStatus(null);

    try {
      await resetDefaultStoredTemplates();
      setIsResetDefaultTemplatesPending(false);
      setResetDefaultTemplatesStatus(RESET_DEFAULT_TEMPLATES_SUCCESS_MESSAGE);
    } catch (error) {
      setResetDefaultTemplatesStatus(`Could not reset default templates. ${getSettingsErrorMessage(error)}`);
    } finally {
      setIsResettingDefaultTemplates(false);
    }
  }

  async function toggleAiTarget(target: AiHandoffTargetSetting): Promise<void> {
    if (!targetAvailability[target.id]) {
      return;
    }

    const nextIsEnabled = !target.isEnabled;
    setAiTargets((currentTargets) =>
      updateAiTargetEnabledState(currentTargets, target.id, nextIsEnabled),
    );

    try {
      await setAiHandoffTargetEnabled(target.id, nextIsEnabled);
    } catch {
      setAiTargets((currentTargets) =>
        updateAiTargetEnabledState(currentTargets, target.id, target.isEnabled),
      );
    }
  }

  return (
    <ScreenContainer style={styles.screen} testID="settings-screen">
      <LinearGradient
        colors={[colors.gradientStart, colors.gradientEnd]}
        end={{ x: 1, y: 1 }}
        start={{ x: 0, y: 0 }}
        style={styles.gradient}
      />
      <ScrollView contentContainerStyle={contentContainerStyle} keyboardShouldPersistTaps="handled">
        <Pressable
          accessibilityLabel="Back to Templates"
          accessibilityRole="button"
          onPress={onBack}
          style={({ pressed }) => [styles.backButton, pressed ? styles.pressed : null]}
          testID="settings-back-button"
        >
          <MaterialIcons color={colors.text} name="arrow-back" size={controls.iconMd} />
          <Text style={styles.backButtonText}>Templates</Text>
        </Pressable>

        <AppHeader
          eyebrow="Settings"
          subtitle="Choose which installed AI apps appear in the selected-text popup. Copy and Share always remain available."
          title="Settings"
        />

        <View style={styles.cardList}>
          <Card style={styles.card} testID="settings-ai-handoff-targets-card">
            <Text style={styles.cardEyebrow}>AI handoff</Text>
            <Text style={styles.cardTitle}>Popup targets</Text>
            <Text style={styles.cardBody}>
              Installed targets are enabled by default. Turn off any or all AI app targets to hide them from the native selected-text popup.
            </Text>
            <View style={styles.targetList}>
              {aiTargets.map((target) => {
                const isInstalled = targetAvailability[target.id];
                return (
                  <Pressable
                    accessibilityLabel={`${target.label} handoff target visibility`}
                    accessibilityRole="switch"
                    accessibilityState={{ checked: target.isEnabled && isInstalled, disabled: !isInstalled }}
                    disabled={!isInstalled}
                    key={target.id}
                    onPress={() => void toggleAiTarget(target)}
                    style={[styles.targetRow, !isInstalled ? styles.targetRowDisabled : null]}
                    testID={`settings-ai-target-${target.id}-switch`}
                  >
                    <View style={styles.rowTextColumn}>
                      <Text style={[styles.rowTitle, !isInstalled ? styles.disabledText : null]}>{target.label}</Text>
                      <Text style={styles.rowBody}>
                        {isInstalled ? 'Show in selected-text popup' : 'Not installed'}
                      </Text>
                    </View>
                    <View style={[styles.toggleTrack, target.isEnabled && isInstalled ? styles.toggleTrackOn : null]}>
                      <View style={[styles.toggleThumb, target.isEnabled && isInstalled ? styles.toggleThumbOn : null]} />
                    </View>
                  </Pressable>
                );
              })}
            </View>
          </Card>

          <Card style={styles.card} testID="settings-recovery-card">
            <Text style={styles.cardEyebrow}>Recovery</Text>
            <Text style={styles.cardTitle}>Reset bundled defaults</Text>
            <Text style={styles.cardBody}>
              {isResetDefaultTemplatesPending
                ? 'Confirm reset to restore bundled default templates. Custom templates and settings will be kept.'
                : 'Restore bundled default templates if defaults were edited or deleted. Custom templates are kept.'}
            </Text>
            {isResetDefaultTemplatesPending ? (
              <View style={styles.buttonRow}>
                <Pressable
                  accessibilityRole="button"
                  disabled={isResettingDefaultTemplates}
                  onPress={cancelResetDefaultTemplates}
                  style={({ pressed }) => [
                    styles.secondaryButton,
                    isResettingDefaultTemplates ? styles.disabled : null,
                    pressed ? styles.pressed : null,
                  ]}
                  testID="settings-reset-default-templates-cancel-button"
                >
                  <Text style={styles.secondaryButtonText}>Cancel</Text>
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  disabled={isResettingDefaultTemplates}
                  onPress={() => void confirmResetDefaultTemplates()}
                  style={({ pressed }) => [
                    styles.primaryButton,
                    isResettingDefaultTemplates ? styles.disabled : null,
                    pressed ? styles.pressed : null,
                  ]}
                  testID="settings-reset-default-templates-confirm-button"
                >
                  <Text style={styles.primaryButtonText}>Confirm reset</Text>
                </Pressable>
              </View>
            ) : (
              <Pressable
                accessibilityRole="button"
                disabled={isResettingDefaultTemplates}
                onPress={requestResetDefaultTemplates}
                style={({ pressed }) => [
                  styles.secondaryButton,
                  isResettingDefaultTemplates ? styles.disabled : null,
                  pressed ? styles.pressed : null,
                ]}
                testID="settings-reset-default-templates-button"
              >
                <Text style={styles.secondaryButtonText}>Reset bundled defaults</Text>
              </Pressable>
            )}
            {resetDefaultTemplatesStatus ? (
              <Text style={getResetDefaultTemplatesStatusStyle(resetDefaultTemplatesStatus)}>
                {resetDefaultTemplatesStatus}
              </Text>
            ) : null}
          </Card>

          {SETTINGS_CARDS.map((card) => (
            <Card key={card.testID} style={styles.card} testID={card.testID}>
              <Text style={styles.cardEyebrow}>{card.eyebrow}</Text>
              <Text style={styles.cardTitle}>{card.title}</Text>
              <Text style={styles.cardBody}>{card.body}</Text>
            </Card>
          ))}
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}

function updateAiTargetEnabledState(
  targets: AiHandoffTargetSetting[],
  targetId: AiHandoffTargetSetting['id'],
  isEnabled: boolean,
): AiHandoffTargetSetting[] {
  return targets.map((target) =>
    target.id === targetId ? { ...target, isEnabled } : target,
  );
}

function getSettingsErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Unknown error.';
}

function getResetDefaultTemplatesStatusStyle(message: string) {
  if (message.startsWith('Could not')) {
    return [styles.statusText, styles.statusTextFailure];
  }

  return [styles.statusText, styles.statusTextSuccess];
}

const styles = StyleSheet.create({
  screen: {
    backgroundColor: colors.gradientStart,
  },
  gradient: {
    bottom: 0,
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
  },
  backButton: {
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: colors.glassPanel,
    borderColor: colors.glassBorderSubtle,
    borderRadius: radii.pill,
    borderWidth: 1,
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.lg,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  backButtonText: {
    color: colors.text,
    fontSize: typography.bodySm,
    fontWeight: '800',
  },
  cardList: {
    gap: spacing.lg,
    paddingBottom: spacing.listBottomPadding,
  },
  card: {
    gap: spacing.sm,
  },
  cardEyebrow: {
    color: colors.primarySoft,
    fontSize: typography.labelCaps,
    fontWeight: '800',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  cardTitle: {
    color: colors.text,
    fontSize: typography.panelTitle,
    fontWeight: '800',
  },
  cardBody: {
    color: colors.textMuted,
    fontSize: typography.bodySm,
    lineHeight: typography.bodySmLineHeight,
  },
  targetList: {
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  targetRow: {
    alignItems: 'center',
    backgroundColor: colors.glassPanel,
    borderColor: colors.glassBorderSubtle,
    borderRadius: radii.lg,
    borderWidth: 1,
    flexDirection: 'row',
    gap: spacing.md,
    padding: spacing.md,
  },
  targetRowDisabled: {
    opacity: 0.62,
  },
  rowTextColumn: {
    flex: 1,
    gap: spacing.xs,
  },
  rowTitle: {
    color: colors.text,
    fontSize: typography.bodyMd,
    fontWeight: '800',
  },
  rowBody: {
    color: colors.textMuted,
    fontSize: typography.bodySm,
    lineHeight: typography.bodySmLineHeight,
  },
  disabledText: {
    color: colors.textSubtle,
  },
  toggleTrack: {
    backgroundColor: colors.glassPanel,
    borderColor: colors.glassBorderSubtle,
    borderRadius: radii.pill,
    borderWidth: 1,
    justifyContent: 'center',
    minHeight: 30,
    paddingHorizontal: 3,
    width: 54,
  },
  toggleTrackOn: {
    backgroundColor: colors.primary,
    borderColor: colors.primarySoft,
  },
  toggleThumb: {
    alignSelf: 'flex-start',
    backgroundColor: colors.textMuted,
    borderRadius: radii.pill,
    height: 22,
    width: 22,
  },
  toggleThumbOn: {
    alignSelf: 'flex-end',
    backgroundColor: colors.text,
  },
  buttonRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  secondaryButton: {
    alignItems: 'center',
    backgroundColor: colors.glassPanel,
    borderColor: colors.glassBorderSubtle,
    borderRadius: radii.pill,
    borderWidth: 1,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  secondaryButtonText: {
    color: colors.text,
    fontSize: typography.bodySm,
    fontWeight: '800',
  },
  primaryButton: {
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderColor: colors.primarySoft,
    borderRadius: radii.pill,
    borderWidth: 1,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  primaryButtonText: {
    color: colors.onPrimary,
    fontSize: typography.bodySm,
    fontWeight: '800',
  },
  disabled: {
    opacity: 0.55,
  },
  statusText: {
    fontSize: typography.bodySm,
    fontWeight: '700',
    lineHeight: typography.bodySmLineHeight,
    marginTop: spacing.xs,
  },
  statusTextFailure: {
    color: colors.dangerBorder,
  },
  statusTextSuccess: {
    color: colors.primarySoft,
  },
  pressed: {
    opacity: 0.78,
  },
});
