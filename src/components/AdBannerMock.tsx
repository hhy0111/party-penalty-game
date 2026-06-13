import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { colors, radius, spacing } from '@/theme/theme';

type AdBannerMockProps = {
  style?: StyleProp<ViewStyle>;
};

export function AdBannerMock({ style }: AdBannerMockProps) {
  return (
    <View accessibilityLabel="광고 영역" style={[styles.banner, style]}>
      <Text style={styles.text}>광고 영역</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    minHeight: 54,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.sm,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  text: {
    color: colors.mutedText,
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: 0,
  },
});
