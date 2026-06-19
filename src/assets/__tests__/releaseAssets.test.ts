import { expect, test } from '@jest/globals';
import { releaseBackgroundSources, releaseGameArtSources } from '../releaseAssets';

test('release visual assets expose every background used by the app flow', () => {
  expect(Object.keys(releaseBackgroundSources).sort()).toEqual([
    'adBreak',
    'gameplay',
    'intro',
    'main',
    'result',
    'settings',
  ]);
});

test('release visual assets expose representative art for all game stages', () => {
  expect(Object.keys(releaseGameArtSources).sort()).toEqual([
    'balance',
    'barrel',
    'bomb',
    'crocodile',
    'finger',
    'king',
    'mission',
    'reaction',
    'roulette',
    'truth',
  ]);
});
