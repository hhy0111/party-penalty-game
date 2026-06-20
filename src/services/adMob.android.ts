import { Platform } from 'react-native';
import mobileAds, {
  AdEventType,
  RewardedAd,
  RewardedAdEventType,
} from 'react-native-google-mobile-ads';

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

const RELEASE_ANDROID_AD_UNIT_IDS: Record<AdKind, string> = {
  banner: 'ca-app-pub-4402708884038037/2310554869',
  rewarded: 'ca-app-pub-4402708884038037/8065178497',
};

const AD_ENV_KEYS: Record<AdKind, string> = {
  banner: 'EXPO_PUBLIC_ADMOB_BANNER_AD_UNIT_ID',
  rewarded: 'EXPO_PUBLIC_ADMOB_REWARDED_AD_UNIT_ID',
};

const REWARDED_LOAD_TIMEOUT_MS = 10000;

let initializationStarted = false;

function getEnvValue(key: string): string | undefined {
  if (typeof process === 'undefined') {
    return undefined;
  }

  const value = process.env[key];
  return value && value.trim().length > 0 ? value.trim() : undefined;
}

export function canUseNativeAds(): boolean {
  return Platform.OS === 'android' && process.env.NODE_ENV !== 'test';
}

export function getAdUnitId(kind: AdKind): string {
  const envValue = getEnvValue(AD_ENV_KEYS[kind]);
  if (envValue) {
    return envValue;
  }

  if (!__DEV__) {
    return RELEASE_ANDROID_AD_UNIT_IDS[kind];
  }

  return TEST_AD_UNIT_IDS[kind].android;
}

export function initializeMobileAds(): void {
  if (initializationStarted || !canUseNativeAds()) {
    return;
  }

  initializationStarted = true;
  void mobileAds().initialize().catch(() => {
    initializationStarted = false;
  });
}

export async function showRewardedAd(): Promise<RewardedAdShowResult> {
  if (!canUseNativeAds()) {
    return 'simulated';
  }

  return new Promise((resolve) => {
    const rewarded = RewardedAd.createForAdRequest(getAdUnitId('rewarded'), {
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
      rewarded.addAdEventListener(RewardedAdEventType.LOADED, () => {
        try {
          rewarded.show();
        } catch {
          finish('failed');
        }
      }),
      rewarded.addAdEventListener(AdEventType.CLOSED, () => finish('shown')),
      rewarded.addAdEventListener(AdEventType.ERROR, () => finish('failed')),
    );

    try {
      rewarded.load();
    } catch {
      finish('failed');
    }
  });
}
