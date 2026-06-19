import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { BannerAd, BannerAdSize } from 'react-native-google-mobile-ads';
import { getAdUnitId } from '@/services/adMob';

type AdBannerMockProps = {
  style?: StyleProp<ViewStyle>;
};

export function AdBannerMock({ style }: AdBannerMockProps) {
  return (
    <View accessibilityLabel="광고 배너" style={[styles.banner, style]}>
      <BannerAd
        unitId={getAdUnitId('banner')}
        size={BannerAdSize.ANCHORED_ADAPTIVE_BANNER}
        requestOptions={{
          requestNonPersonalizedAdsOnly: true,
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    minHeight: 54,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
