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

import { colors, radii, spacing, typography } from './designSystem';

type ScreenContainerProps = ViewProps & {
  children: ReactNode;
};

export function ScreenContainer({ children, style, ...props }: ScreenContainerProps) {
  return (
    <View style={[styles.screen, style]} {...props}>
      {children}
    </View>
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
    <View style={[styles.card, style]} {...props}>
      {children}
    </View>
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
  },
  iconTile: {
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderRadius: radii.lg,
    height: 52,
    justifyContent: 'center',
    width: 52,
  },
  iconTileText: {
    color: colors.surface,
    fontSize: 24,
    fontWeight: '800',
  },
  headerTextColumn: {
    flex: 1,
    gap: spacing.xs,
  },
  eyebrow: {
    color: colors.primary,
    fontSize: typography.eyebrow,
    fontWeight: '800',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  title: {
    color: colors.text,
    fontSize: typography.title,
    fontWeight: '800',
  },
  subtitle: {
    color: colors.textMuted,
    fontSize: typography.body,
    lineHeight: 20,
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
    fontSize: typography.heading,
    fontWeight: '800',
  },
  countBadge: {
    backgroundColor: colors.primarySoft,
    borderRadius: radii.pill,
    color: colors.primaryDark,
    fontSize: typography.small,
    fontWeight: '700',
    overflow: 'hidden',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  helperText: {
    color: colors.textMuted,
    fontSize: typography.body,
    lineHeight: 20,
  },
  card: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radii.lg,
    borderWidth: 1,
    gap: spacing.md,
    padding: spacing.lg,
  },
  compactRow: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.border,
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
  },
  rowTitle: {
    color: colors.text,
    fontSize: typography.subheading,
    fontWeight: '700',
  },
  rowBody: {
    color: colors.textMuted,
    fontSize: typography.body,
    lineHeight: 20,
  },
  rowTrailing: {
    alignItems: 'flex-end',
  },
  button: {
    alignItems: 'center',
    borderRadius: radii.pill,
    borderWidth: 1,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  primaryButton: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  secondaryButton: {
    backgroundColor: colors.surface,
    borderColor: colors.borderStrong,
  },
  dangerButton: {
    backgroundColor: colors.dangerSoft,
    borderColor: colors.dangerSoft,
  },
  buttonDisabled: {
    backgroundColor: colors.disabled,
    borderColor: colors.disabled,
  },
  buttonPressed: {
    opacity: 0.8,
  },
  buttonText: {
    fontSize: typography.body,
    fontWeight: '800',
  },
  primaryButtonText: {
    color: colors.surface,
  },
  secondaryButtonText: {
    color: colors.primaryDark,
  },
  dangerButtonText: {
    color: colors.danger,
  },
  buttonTextDisabled: {
    color: colors.textSubtle,
  },
  searchField: {
    backgroundColor: colors.surface,
    borderColor: colors.borderStrong,
    borderRadius: radii.pill,
    borderWidth: 1,
    color: colors.text,
    fontSize: typography.body,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  toggleRow: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radii.md,
    borderWidth: 1,
    flexDirection: 'row',
    gap: spacing.md,
    padding: spacing.md,
  },
  toggleTrack: {
    backgroundColor: colors.disabled,
    borderRadius: radii.pill,
    height: 28,
    justifyContent: 'center',
    padding: 3,
    width: 48,
  },
  toggleTrackOn: {
    backgroundColor: colors.primary,
  },
  toggleThumb: {
    backgroundColor: colors.surface,
    borderRadius: radii.pill,
    height: 22,
    width: 22,
  },
  toggleThumbOn: {
    alignSelf: 'flex-end',
  },
  emptyState: {
    backgroundColor: colors.surfaceMuted,
    borderColor: colors.border,
    borderRadius: radii.lg,
    borderWidth: 1,
    gap: spacing.xs,
    padding: spacing.lg,
  },
  emptyTitle: {
    color: colors.text,
    fontSize: typography.subheading,
    fontWeight: '800',
  },
  emptyBody: {
    color: colors.textMuted,
    fontSize: typography.body,
    lineHeight: 20,
  },
});
