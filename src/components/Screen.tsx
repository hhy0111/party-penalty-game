import { type PropsWithChildren } from 'react';
import { ImageBackground, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { releaseBackgroundSources, type ReleaseBackgroundVariant } from '@/assets/releaseAssets';
import { colors, spacing } from '@/theme/theme';

type ScreenBackgroundVariant = ReleaseBackgroundVariant;
const PHONE_APP_MAX_WIDTH = 390;

type ScreenProps = PropsWithChildren<{
  withPadding?: boolean;
  backgroundVariant?: ScreenBackgroundVariant;
  style?: StyleProp<ViewStyle>;
}>;

export function Screen({ children, withPadding = true, backgroundVariant = 'main', style }: ScreenProps) {
  return (
    <SafeAreaView style={[styles.screen, style]}>
      <ImageBackground
        resizeMode="cover"
        source={releaseBackgroundSources[backgroundVariant]}
        style={[styles.background, withPadding ? styles.padded : null]}
        testID={`screen-background-${backgroundVariant}`}
      >
        <View pointerEvents="none" style={styles.dim} />
        <View testID="screen-content" style={styles.content}>{children}</View>
      </ImageBackground>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  background: {
    flex: 1,
  },
  padded: {
    padding: spacing.md,
  },
  dim: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(16,19,31,0.62)',
  },
  content: {
    flex: 1,
    width: '100%',
    maxWidth: PHONE_APP_MAX_WIDTH,
    alignSelf: 'center',
  },
});
