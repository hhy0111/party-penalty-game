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
    backgroundColor: colors.surfaceStrong,
    borderColor: colors.yellow,
  },
  ghost: {
    backgroundColor: colors.surfaceStrong,
    borderColor: colors.border,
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
        <Text style={styles.title}>{title}</Text>
        {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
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
    color: colors.text,
    fontSize: 20,
    fontWeight: '800',
    letterSpacing: 0,
    textAlign: 'center',
  },
  subtitle: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '600',
    letterSpacing: 0,
    textAlign: 'center',
    opacity: 0.86,
  },
  pressed: {
    opacity: 0.82,
  },
  disabled: {
    opacity: 0.44,
  },
});
