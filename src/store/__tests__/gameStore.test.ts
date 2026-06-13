import { describe, expect, test } from '@jest/globals';
import { gameReducer, initialGameState } from '../gameStore';

describe('gameReducer', () => {
  test('selecting participant count creates numbered players and resets session counts', () => {
    const state = gameReducer(initialGameState, { type: 'selectPlayerCount', count: 4 });

    expect(state.selectedPlayerCount).toBe(4);
    expect(state.players).toEqual([1, 2, 3, 4]);
    expect(state.penaltyCounts).toEqual({ 1: 0, 2: 0, 3: 0, 4: 0 });
    expect(state.completedRoundCount).toBe(0);
  });

  test('game selection preserves participant counts and penalty counts', () => {
    const withPlayers = gameReducer(initialGameState, { type: 'selectPlayerCount', count: 3 });
    const withPenalty = gameReducer(withPlayers, { type: 'finishRound', penaltyPlayer: 2 });
    const selected = gameReducer(withPenalty, { type: 'selectGame', gameId: 'roulette', mode: 'manual' });

    expect(selected.players).toEqual([1, 2, 3]);
    expect(selected.penaltyCounts[2]).toBe(1);
    expect(selected.currentGame).toBe('roulette');
    expect(selected.gameMode).toBe('manual');
  });

  test('finishing a round increments counts and sets ad flag on round 10', () => {
    let state = gameReducer(initialGameState, { type: 'selectPlayerCount', count: 2 });
    for (let round = 0; round < 10; round += 1) {
      state = gameReducer(state, { type: 'finishRound', penaltyPlayer: 1 });
    }

    expect(state.completedRoundCount).toBe(10);
    expect(state.penaltyCounts[1]).toBe(10);
    expect(state.shouldShowAdAfterRound).toBe(true);
  });
});
