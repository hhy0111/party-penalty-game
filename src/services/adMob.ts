import { Platform } from 'react-native';

declare const require: (moduleName: string) => typeof import('react-native-google-mobile-ads');

type GoogleMobileAdsModule = typeof import('react-native-google-mobile-ads');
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
const REWARDED_LOAD_TIMEOUT_MS = 10000;

let cachedModule: GoogleMobileAdsModule | null | undefined;
let initializationStarted = false;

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

export function getGoogleMobileAdsModule(): GoogleMobileAdsModule | null {
  if (!canUseNativeAds()) {
    return null;
  }

  if (cachedModule !== undefined) {
    return cachedModule;
  }

  try {
    cachedModule = require('react-native-google-mobile-ads');
  } catch {
    cachedModule = null;
  }

  return cachedModule;
}

export function initializeMobileAds(): void {
  if (initializationStarted) {
    return;
  }

  const ads = getGoogleMobileAdsModule();
  if (!ads?.default) {
    return;
  }

  initializationStarted = true;
  void ads.default().initialize().catch(() => {
    initializationStarted = false;
  });
}

export async function showRewardedAd(): Promise<RewardedAdShowResult> {
  const ads = getGoogleMobileAdsModule();

  if (!ads) {
    await wait(FALLBACK_AD_DELAY_MS);
    return 'simulated';
  }

  return new Promise((resolve) => {
    const rewarded = ads.RewardedAd.createForAdRequest(getAdUnitId('rewarded'), {
      requestNonPersonalizedAdsOnly: true,
    });

    let didFinish = false;
    const subscriptions: Array<() => void> = [];

    const finish = (result: RewardedAdShowResult) => {
      if (didFinish) {
        return;
      }

      didFinish = true;
      clearTimeout(timeout);
      subscriptions.forEach((unsubscribe) => unsubscribe());
      resolve(result);
    };

    const timeout = setTimeout(() => finish('timeout'), REWARDED_LOAD_TIMEOUT_MS);

    subscriptions.push(
      rewarded.addAdEventListener(ads.RewardedAdEventType.LOADED, () => {
        try {
          rewarded.show();
        } catch {
          finish('failed');
        }
      }),
      rewarded.addAdEventListener(ads.AdEventType.CLOSED, () => finish('shown')),
      rewarded.addAdEventListener(ads.AdEventType.ERROR, () => finish('failed')),
    );

    try {
      rewarded.load();
    } catch {
      finish('failed');
    }
  });
}
