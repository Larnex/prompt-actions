import { useEffect, useState, type ReactNode } from 'react';
import {
  Animated,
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

export function Card({ children, style, ...props }: ScreenContainerProps) {
  return (
    <NativeWindView className="rounded-pa-lg border border-pa-glass-border bg-pa-glass-card" style={[styles.card, style]} {...props}>
      {children}
    </NativeWindView>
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

type ToggleControlProps = Pick<PressableProps, 'accessibilityLabel' | 'onPress' | 'testID'> & {
  disabled?: boolean;
  isOn: boolean;
};

export function ToggleControl({ accessibilityLabel, disabled, isOn, onPress, testID }: ToggleControlProps) {
  const [progress] = useState(() => new Animated.Value(isOn ? 1 : 0));
  const toggleStyle = [
    styles.toggleControl,
    isOn ? styles.toggleControlOn : null,
    disabled ? styles.toggleControlDisabled : null,
  ];
  const thumbStyle = [
    styles.toggleThumb,
    isOn ? styles.toggleThumbOn : null,
    {
      transform: [
        {
          translateX: progress.interpolate({
            inputRange: [0, 1],
            outputRange: [0, 26],
          }),
        },
      ],
    },
  ];

  useEffect(() => {
    Animated.spring(progress, {
      damping: 16,
      mass: 0.6,
      stiffness: 220,
      toValue: isOn ? 1 : 0,
      useNativeDriver: true,
    }).start();
  }, [isOn, progress]);

  if (!onPress) {
    return (
      <View style={toggleStyle}>
        <Animated.View style={thumbStyle} />
      </View>
    );
  }

  return (
    <Pressable
      accessibilityLabel={accessibilityLabel}
      accessibilityRole="switch"
      accessibilityState={{ checked: isOn, disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        ...toggleStyle,
        pressed ? styles.toggleControlPressed : null,
      ]}
      testID={testID}
    >
      <Animated.View style={thumbStyle} />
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
  card: {
    backgroundColor: colors.glassCard,
    borderColor: colors.glassBorder,
    borderRadius: radii.lg,
    borderWidth: 1,
    gap: spacing.md,
    padding: spacing.lg,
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
  toggleControl: {
    alignItems: 'flex-start',
    backgroundColor: colors.glassInput,
    borderColor: colors.glassBorder,
    borderRadius: radii.pill,
    borderWidth: 1,
    height: 30,
    justifyContent: 'center',
    paddingHorizontal: 3,
    width: 54,
  },
  toggleControlOn: {
    backgroundColor: colors.primarySoftWash,
    borderColor: colors.primarySoft,
  },
  toggleControlDisabled: {
    opacity: 0.55,
  },
  toggleControlPressed: {
    opacity: 0.78,
    transform: [{ scale: 0.96 }],
  },
  toggleThumb: {
    backgroundColor: colors.textSubtle,
    borderRadius: radii.pill,
    height: 22,
    width: 22,
  },
  toggleThumbOn: {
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
