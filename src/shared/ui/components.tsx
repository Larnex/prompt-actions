import type { ReactNode } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type PressableProps,
  type StyleProp,
  type TextInputProps,
  type ViewProps,
  type ViewStyle,
} from 'react-native';

import { NativeWindView } from './nativewind';
import { colors, radii, spacing, typography } from './tokens';

type ScreenContainerProps = ViewProps & {
  children: ReactNode;
};

export function ScreenContainer({ children, style, ...props }: ScreenContainerProps) {
  return (
    <NativeWindView className="flex-1 bg-pa-background" style={[styles.screen, style]} {...props}>
      {children}
    </NativeWindView>
  );
}

type AppHeaderProps = {
  eyebrow?: string;
  title: string;
  subtitle?: string;
};

export function AppHeader({ eyebrow, title, subtitle }: AppHeaderProps) {
  return (
    <View style={styles.header}>
      <View style={styles.iconTile}>
        <Text style={styles.iconTileText}>✦</Text>
      </View>
      <View style={styles.headerTextColumn}>
        {eyebrow ? <Text style={styles.eyebrow}>{eyebrow}</Text> : null}
        <Text style={styles.title}>{title}</Text>
        {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      </View>
    </View>
  );
}

type SectionHeaderProps = {
  title: string;
  count?: number;
  helperText?: string;
};

export function SectionHeader({ title, count, helperText }: SectionHeaderProps) {
  return (
    <View style={styles.sectionHeader}>
      <View style={styles.sectionTitleRow}>
        <Text style={styles.sectionTitle}>{title}</Text>
        {typeof count === 'number' ? <Text style={styles.countBadge}>{count}</Text> : null}
      </View>
      {helperText ? <Text style={styles.helperText}>{helperText}</Text> : null}
    </View>
  );
}

export function Card({ children, style, ...props }: ScreenContainerProps) {
  return (
    <NativeWindView className="rounded-pa-lg border border-pa-glass-border bg-pa-glass-card" style={[styles.card, style]} {...props}>
      {children}
    </NativeWindView>
  );
}

type CompactRowProps = {
  title: string;
  body?: string;
  leading?: ReactNode;
  trailing?: ReactNode;
};

export function CompactRow({ title, body, leading, trailing }: CompactRowProps) {
  return (
    <View style={styles.compactRow}>
      {leading ? <View style={styles.rowLeading}>{leading}</View> : null}
      <View style={styles.rowTextColumn}>
        <Text style={styles.rowTitle}>{title}</Text>
        {body ? <Text style={styles.rowBody}>{body}</Text> : null}
      </View>
      {trailing ? <View style={styles.rowTrailing}>{trailing}</View> : null}
    </View>
  );
}

type ButtonTone = 'primary' | 'secondary' | 'danger';

type ButtonProps = Omit<PressableProps, 'style'> & {
  label: string;
  style?: StyleProp<ViewStyle>;
  tone?: ButtonTone;
};

export function Button({ disabled, label, style, tone = 'primary', ...props }: ButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      style={({ pressed }) => [
        styles.button,
        tone === 'primary' ? styles.primaryButton : null,
        tone === 'secondary' ? styles.secondaryButton : null,
        tone === 'danger' ? styles.dangerButton : null,
        disabled ? styles.buttonDisabled : null,
        pressed ? styles.buttonPressed : null,
        style,
      ]}
      {...props}
    >
      <Text
        style={[
          styles.buttonText,
          tone === 'primary' ? styles.primaryButtonText : null,
          tone === 'secondary' ? styles.secondaryButtonText : null,
          tone === 'danger' ? styles.dangerButtonText : null,
          disabled ? styles.buttonTextDisabled : null,
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

type SearchFieldProps = TextInputProps & {
  label: string;
};

export function SearchField({ label, style, ...props }: SearchFieldProps) {
  return (
    <TextInput
      accessibilityLabel={label}
      autoCapitalize="none"
      autoCorrect={false}
      placeholderTextColor={colors.textSubtle}
      style={[styles.searchField, style]}
      {...props}
    />
  );
}

type ToggleRowProps = {
  body?: string;
  isOn: boolean;
  onPress: () => void;
  testID?: string;
  title: string;
};

export function ToggleRow({ body, isOn, onPress, testID, title }: ToggleRowProps) {
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityState={{ checked: isOn }}
      onPress={onPress}
      style={styles.toggleRow}
      testID={testID}
    >
      <View style={styles.rowTextColumn}>
        <Text style={styles.rowTitle}>{title}</Text>
        {body ? <Text style={styles.rowBody}>{body}</Text> : null}
      </View>
      <View style={[styles.toggleTrack, isOn ? styles.toggleTrackOn : null]}>
        <View style={[styles.toggleThumb, isOn ? styles.toggleThumbOn : null]} />
      </View>
    </Pressable>
  );
}

type EmptyStateProps = {
  title: string;
  body: string;
};

export function EmptyState({ body, title }: EmptyStateProps) {
  return (
    <View style={styles.emptyState}>
      <Text style={styles.emptyTitle}>{title}</Text>
      <Text style={styles.emptyBody}>{body}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    backgroundColor: colors.background,
    flex: 1,
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.md,
    paddingBottom: spacing.sm,
  },
  iconTile: {
    alignItems: 'center',
    backgroundColor: colors.glassCard,
    borderColor: colors.glassBorder,
    borderRadius: radii.lg,
    borderWidth: 1,
    height: 52,
    justifyContent: 'center',
    width: 52,
  },
  iconTileText: {
    color: colors.primarySoft,
    fontSize: 24,
    fontWeight: '800',
  },
  headerTextColumn: {
    flex: 1,
    gap: spacing.xs,
  },
  eyebrow: {
    color: colors.primarySoft,
    fontSize: typography.labelCaps,
    fontWeight: '800',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  title: {
    color: colors.text,
    fontSize: 32,
    fontWeight: '900',
    letterSpacing: -0.5,
  },
  subtitle: {
    color: colors.textMuted,
    fontSize: typography.bodySm,
    lineHeight: typography.bodySmLineHeight,
  },
  sectionHeader: {
    gap: spacing.xs,
  },
  sectionTitleRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.sm,
  },
  sectionTitle: {
    color: colors.text,
    fontSize: typography.panelTitle,
    fontWeight: '800',
  },
  countBadge: {
    backgroundColor: 'rgba(255, 181, 149, 0.14)',
    borderRadius: radii.pill,
    color: colors.primarySoft,
    fontSize: typography.labelCaps,
    fontWeight: '700',
    overflow: 'hidden',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  helperText: {
    color: colors.textMuted,
    fontSize: typography.bodySm,
    lineHeight: typography.bodySmLineHeight,
  },
  card: {
    backgroundColor: colors.glassCard,
    borderColor: colors.glassBorder,
    borderRadius: radii.lg,
    borderWidth: 1,
    gap: spacing.md,
    padding: spacing.lg,
  },
  compactRow: {
    alignItems: 'center',
    backgroundColor: colors.glassCard,
    borderColor: colors.glassBorder,
    borderRadius: radii.md,
    borderWidth: 1,
    flexDirection: 'row',
    gap: spacing.md,
    padding: spacing.md,
  },
  rowLeading: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowTextColumn: {
    flex: 1,
    gap: spacing.xs,
    minWidth: 0,
  },
  rowTitle: {
    color: colors.text,
    fontSize: typography.panelTitle,
    fontWeight: '800',
  },
  rowBody: {
    color: colors.textMuted,
    fontSize: typography.bodySm,
    lineHeight: typography.bodySmLineHeight,
  },
  rowTrailing: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  button: {
    alignItems: 'center',
    borderRadius: radii.md,
    borderWidth: 1,
    justifyContent: 'center',
    minHeight: 44,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
  },
  primaryButton: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  secondaryButton: {
    backgroundColor: colors.glassInput,
    borderColor: colors.glassBorder,
  },
  dangerButton: {
    backgroundColor: colors.dangerSurface,
    borderColor: colors.dangerBorder,
  },
  buttonPressed: {
    opacity: 0.82,
    transform: [{ scale: 0.98 }],
  },
  buttonDisabled: {
    opacity: 0.55,
  },
  buttonText: {
    fontSize: typography.bodySm,
    fontWeight: '800',
  },
  primaryButtonText: {
    color: colors.onPrimary,
  },
  secondaryButtonText: {
    color: colors.text,
  },
  dangerButtonText: {
    color: colors.danger,
  },
  buttonTextDisabled: {
    opacity: 0.8,
  },
  searchField: {
    backgroundColor: colors.glassInput,
    borderColor: colors.glassBorder,
    borderRadius: radii.md,
    borderWidth: 1,
    color: colors.text,
    fontSize: typography.bodyMd,
    minHeight: 48,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  toggleRow: {
    alignItems: 'center',
    backgroundColor: colors.glassCard,
    borderColor: colors.glassBorder,
    borderRadius: radii.md,
    borderWidth: 1,
    flexDirection: 'row',
    gap: spacing.md,
    padding: spacing.md,
  },
  toggleTrack: {
    backgroundColor: colors.glassInput,
    borderColor: colors.glassBorder,
    borderRadius: radii.pill,
    borderWidth: 1,
    height: 28,
    justifyContent: 'center',
    padding: 3,
    width: 50,
  },
  toggleTrackOn: {
    backgroundColor: 'rgba(255, 181, 149, 0.24)',
    borderColor: colors.primarySoft,
  },
  toggleThumb: {
    backgroundColor: colors.textSubtle,
    borderRadius: radii.pill,
    height: 20,
    width: 20,
  },
  toggleThumbOn: {
    alignSelf: 'flex-end',
    backgroundColor: colors.primarySoft,
  },
  emptyState: {
    backgroundColor: colors.glassCard,
    borderColor: colors.glassBorder,
    borderRadius: radii.md,
    borderWidth: 1,
    gap: spacing.xs,
    padding: spacing.lg,
  },
  emptyTitle: {
    color: colors.text,
    fontSize: typography.panelTitle,
    fontWeight: '800',
  },
  emptyBody: {
    color: colors.textMuted,
    fontSize: typography.bodySm,
    lineHeight: typography.bodySmLineHeight,
  },
});
