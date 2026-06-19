jest.mock('react-native-google-mobile-ads', () => {
  const rewardedAd = {
    addAdEventListener: jest.fn(() => jest.fn()),
    load: jest.fn(),
    show: jest.fn(),
  };

  return {
    __esModule: true,
    default: () => ({
      initialize: jest.fn(() => Promise.resolve()),
    }),
    AdEventType: {
      CLOSED: 'closed',
      ERROR: 'error',
    },
    BannerAd: () => null,
    BannerAdSize: {
      ANCHORED_ADAPTIVE_BANNER: 'ANCHORED_ADAPTIVE_BANNER',
    },
    RewardedAd: {
      createForAdRequest: jest.fn(() => rewardedAd),
    },
    RewardedAdEventType: {
      LOADED: 'loaded',
    },
  };
});
