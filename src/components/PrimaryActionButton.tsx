import { Pressable, StyleSheet, Text, View, type GestureResponderEvent, type StyleProp, type ViewStyle } from 'react-native';
import { colors, radius, spacing } from '@/theme/theme';

type PrimaryActionButtonVariant = 'coral' | 'mint' | 'yellow' | 'ghost';

type PrimaryActionButtonProps = {
  title: string;
  subtitle?: string;
  onPress?: (event: GestureResponderEvent) => void;
  variant?: PrimaryActionButtonVariant;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
};

const variantStyles: Record<PrimaryActionButtonVariant, ViewStyle> = {
  coral: {
    backgroundColor: colors.coral,
    borderColor: colors.coral,
  },
  mint: {
    backgroundColor: colors.mint,
    borderColor: colors.mint,
  },
  yellow: {
    backgroundColor: colors.yellow,
    borderColor: colors.yellow,
  },
  ghost: {
    backgroundColor: colors.surfaceStrong,
    borderColor: colors.border,
  },
};

const variantTextColors: Record<PrimaryActionButtonVariant, { title: string; subtitle: string }> = {
  coral: {
    title: colors.text,
    subtitle: colors.background,
  },
  mint: {
    title: colors.background,
    subtitle: colors.background,
  },
  yellow: {
    title: colors.background,
    subtitle: colors.background,
  },
  ghost: {
    title: colors.text,
    subtitle: colors.mutedText,
  },
};

export function PrimaryActionButton({
  title,
  subtitle,
  onPress,
  variant = 'coral',
  disabled = false,
  style,
}: PrimaryActionButtonProps) {
  const textColors = variantTextColors[variant];

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        variantStyles[variant],
        pressed && !disabled ? styles.pressed : null,
        disabled ? styles.disabled : null,
        style,
      ]}
    >
      <View style={styles.copy}>
        <Text style={[styles.title, { color: textColors.title }]}>{title}</Text>
        {subtitle ? <Text style={[styles.subtitle, { color: textColors.subtitle }]}>{subtitle}</Text> : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 64,
    justifyContent: 'center',
    borderWidth: 1,
    borderRadius: radius.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  copy: {
    gap: spacing.xs,
  },
  title: {
    fontSize: 20,
    fontWeight: '800',
    letterSpacing: 0,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 14,
    fontWeight: '600',
    letterSpacing: 0,
    textAlign: 'center',
  },
  pressed: {
    opacity: 0.82,
  },
  disabled: {
    opacity: 0.44,
  },
});
