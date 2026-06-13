import { describe, expect, test } from '@jest/globals';
import { canShowBannerOnRoute, getPostAdDestination } from '../adService';

describe('canShowBannerOnRoute', () => {
  test('allows banners only on non-gameplay ad-safe routes', () => {
    expect(canShowBannerOnRoute('/player-count')).toBe(true);
    expect(canShowBannerOnRoute('/game-mode')).toBe(true);
    expect(canShowBannerOnRoute('/game-list')).toBe(true);
    expect(canShowBannerOnRoute('/result')).toBe(true);
    expect(canShowBannerOnRoute('/settings')).toBe(true);
  });

  test('denies banners on gameplay routes', () => {
    expect(canShowBannerOnRoute('/games/crocodile')).toBe(false);
    expect(canShowBannerOnRoute('/games/reaction-touch')).toBe(false);
    expect(canShowBannerOnRoute('/games/roulette')).toBe(false);
  });

  test('denies banners on unknown routes', () => {
    expect(canShowBannerOnRoute('/ad-break')).toBe(false);
    expect(canShowBannerOnRoute('/')).toBe(false);
  });
});

describe('getPostAdDestination', () => {
  test('routes random mode to game intro', () => {
    expect(getPostAdDestination('random')).toBe('/game-intro');
  });

  test('routes manual or missing mode to game list', () => {
    expect(getPostAdDestination('manual')).toBe('/game-list');
    expect(getPostAdDestination(null)).toBe('/game-list');
  });
});
