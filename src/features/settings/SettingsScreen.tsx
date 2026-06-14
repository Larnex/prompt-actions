import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { LinearGradient } from 'expo-linear-gradient';
import { type ComponentProps } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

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
  {
    body: 'Use Templates menu › Reset bundled defaults to recover missing bundled prompt templates while keeping custom templates.',
    eyebrow: 'Recovery',
    testID: 'settings-recovery-card',
    title: 'Restore bundled defaults from Templates',
  },
  {
    body: 'Settings is a secondary screen for local status and recovery notes. Handoff target switches are intentionally not shown in this slice.',
    eyebrow: 'Status',
    testID: 'settings-status-card',
    title: 'Management app shell',
  },
];

export function SettingsScreen({ contentContainerStyle, onBack }: SettingsScreenProps) {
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
          subtitle="Local-first recovery and app status. AI handoff controls will arrive in a later slice."
          title="Settings"
        />

        <View style={styles.cardList}>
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
  pressed: {
    opacity: 0.78,
  },
});
