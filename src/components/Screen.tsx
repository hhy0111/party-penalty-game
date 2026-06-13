import { type PropsWithChildren } from 'react';
import { StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, spacing } from '@/theme/theme';

type ScreenProps = PropsWithChildren<{
  withPadding?: boolean;
  style?: StyleProp<ViewStyle>;
}>;

export function Screen({ children, withPadding = true, style }: ScreenProps) {
  return (
    <SafeAreaView style={[styles.screen, withPadding ? styles.padded : null, style]}>
      {children}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  padded: {
    padding: spacing.md,
  },
});
