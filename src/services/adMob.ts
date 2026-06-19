import { Platform } from 'react-native';

type AdKind = 'banner' | 'rewarded';
type RewardedAdShowResult = 'shown' | 'simulated' | 'failed' | 'timeout';

const TEST_AD_UNIT_IDS: Record<AdKind, { android: string; ios: string }> = {
  banner: {
    android: 'ca-app-pub-3940256099942544/6300978111',
    ios: 'ca-app-pub-3940256099942544/2934735716',
  },
  rewarded: {
    android: 'ca-app-pub-3940256099942544/5224354917',
    ios: 'ca-app-pub-3940256099942544/1712485313',
  },
};

const AD_ENV_KEYS: Record<AdKind, string> = {
  banner: 'EXPO_PUBLIC_ADMOB_BANNER_AD_UNIT_ID',
  rewarded: 'EXPO_PUBLIC_ADMOB_REWARDED_AD_UNIT_ID',
};

const FALLBACK_AD_DELAY_MS = 600;

function getEnvValue(key: string): string | undefined {
  if (typeof process === 'undefined') {
    return undefined;
  }

  const value = process.env[key];
  return value && value.trim().length > 0 ? value.trim() : undefined;
}

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

export function canUseNativeAds(): boolean {
  return (Platform.OS === 'android' || Platform.OS === 'ios') && process.env.NODE_ENV !== 'test';
}

export function getAdUnitId(kind: AdKind): string {
  const envValue = getEnvValue(AD_ENV_KEYS[kind]);
  if (envValue) {
    return envValue;
  }

  return Platform.OS === 'ios' ? TEST_AD_UNIT_IDS[kind].ios : TEST_AD_UNIT_IDS[kind].android;
}

export function getGoogleMobileAdsModule(): null {
  return null;
}

export function initializeMobileAds(): void {
  // Native AdMob is loaded from platform-specific Android/iOS files.
}

export async function showRewardedAd(): Promise<RewardedAdShowResult> {
  await wait(FALLBACK_AD_DELAY_MS);
  return 'simulated';
}
