import { describe, expect, test } from '@jest/globals';
import {
  buildPlayers,
  formatPlayer,
  getNextPlayerNumber,
  getNextPlayerIndex,
  getPreviousPlayerNumber,
  createPenaltyCounts,
  finishRoundState,
  pickRandomItem,
  pickRandomPlayer,
  resolveBalanceTarget,
  resolveMissionTarget,
} from '../gameEngine';

describe('gameEngine participants', () => {
  test('builds numbered participants from 2 through 10 only', () => {
    expect(buildPlayers(2)).toEqual([1, 2]);
    expect(buildPlayers(4)).toEqual([1, 2, 3, 4]);
    expect(buildPlayers(10)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    expect(() => buildPlayers(1)).toThrow('Participant count must be between 2 and 10');
    expect(() => buildPlayers(11)).toThrow('Participant count must be between 2 and 10');
  });

  test('formats participant labels in Korean number style', () => {
    expect(formatPlayer(3)).toBe('3번');
  });

  test('wraps next and previous participant order', () => {
    const players = [1, 2, 3, 4];
    expect(getNextPlayerIndex(2, players)).toBe(3);
    expect(getNextPlayerIndex(3, players)).toBe(0);
    expect(getNextPlayerNumber(4, players)).toBe(1);
    expect(getPreviousPlayerNumber(1, players)).toBe(4);
  });
});

describe('gameEngine rounds', () => {
  test('creates zero penalty counts for all participants', () => {
    expect(createPenaltyCounts([1, 2, 3])).toEqual({ 1: 0, 2: 0, 3: 0 });
  });

  test('increments round count, target penalty count, and ad flag on 10th round', () => {
    const result = finishRoundState({
      completedRoundCount: 9,
      penaltyCounts: { 1: 0, 2: 1, 3: 0 },
      penaltyPlayer: 3,
    });

    expect(result.completedRoundCount).toBe(10);
    expect(result.penaltyCounts).toEqual({ 1: 0, 2: 1, 3: 1 });
    expect(result.shouldShowAdAfterRound).toBe(true);
  });
});

describe('gameEngine target resolution', () => {
  test('picks deterministic random items and participants with injected random', () => {
    expect(pickRandomItem(['first', 'second', 'third'], () => 0.75)).toBe('third');
    expect(pickRandomPlayer([1, 2, 3, 4], () => 0.25)).toBe(2);
  });

  test('resolves mission targets relative to current participant', () => {
    const players = [1, 2, 3, 4];
    expect(resolveMissionTarget({ action: 'current' }, 2, players)).toBe(3);
    expect(resolveMissionTarget({ action: 'left' }, 0, players)).toBe(4);
    expect(resolveMissionTarget({ action: 'right' }, 3, players)).toBe(1);
  });

  test('resolves balance minority and tie targets with injected random', () => {
    expect(resolveBalanceTarget({ A: [1], B: [2, 3, 4] }, [1, 2, 3, 4], () => 0)).toBe(1);
    expect(resolveBalanceTarget({ A: [1, 2], B: [3, 4] }, [1, 2, 3, 4], () => 0.5)).toBe(3);
  });

  test('falls back to all participants when a balance side has no choices', () => {
    expect(resolveBalanceTarget({ A: [], B: [1, 2, 3, 4] }, [1, 2, 3, 4], () => 0.25)).toBe(2);
  });
});
