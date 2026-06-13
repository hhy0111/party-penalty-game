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

  test('selecting participant count preserves user preferences', () => {
    const withoutSound = gameReducer(initialGameState, { type: 'setSoundEnabled', enabled: false });
    const withoutVibration = gameReducer(withoutSound, { type: 'setVibrationEnabled', enabled: false });
    const withPenaltyLabel = gameReducer(withoutVibration, { type: 'setPenaltyLabel', label: '미션 벌칙' });
    const state = gameReducer(withPenaltyLabel, { type: 'selectPlayerCount', count: 4 });

    expect(state.players).toEqual([1, 2, 3, 4]);
    expect(state.penaltyCounts).toEqual({ 1: 0, 2: 0, 3: 0, 4: 0 });
    expect(state.soundEnabled).toBe(false);
    expect(state.vibrationEnabled).toBe(false);
    expect(state.penaltyLabel).toBe('미션 벌칙');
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

  test('advance turn is a no-op when no players are selected', () => {
    const state = gameReducer(initialGameState, { type: 'advanceTurn' });

    expect(state).toBe(initialGameState);
    expect(state.currentPlayerIndex).toBe(0);
  });

  test('advance turn wraps from last participant to first', () => {
    const withPlayers = gameReducer(initialGameState, { type: 'selectPlayerCount', count: 3 });
    const state = gameReducer({ ...withPlayers, currentPlayerIndex: 2 }, { type: 'advanceTurn' });

    expect(state.currentPlayerIndex).toBe(0);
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

  test('finishing a round is a no-op before participants are selected', () => {
    const state = gameReducer(initialGameState, { type: 'finishRound', penaltyPlayer: 1 });

    expect(state).toBe(initialGameState);
    expect(state.completedRoundCount).toBe(0);
    expect(state.penaltyCounts).toEqual({});
    expect(state.lastPenaltyPlayer).toBeNull();
  });

  test('finishing a round is a no-op for a player outside selected participants', () => {
    const withPlayers = gameReducer(initialGameState, { type: 'selectPlayerCount', count: 2 });
    const state = gameReducer(withPlayers, { type: 'finishRound', penaltyPlayer: 3 });

    expect(state).toBe(withPlayers);
    expect(state.completedRoundCount).toBe(0);
    expect(state.penaltyCounts).toEqual({ 1: 0, 2: 0 });
    expect(state.lastPenaltyPlayer).toBeNull();
  });

  test('clear ad flag clears an ad flag after a 10th round', () => {
    let state = gameReducer(initialGameState, { type: 'selectPlayerCount', count: 2 });
    for (let round = 0; round < 10; round += 1) {
      state = gameReducer(state, { type: 'finishRound', penaltyPlayer: 1 });
    }

    const cleared = gameReducer(state, { type: 'clearAdFlag' });

    expect(state.shouldShowAdAfterRound).toBe(true);
    expect(cleared.shouldShowAdAfterRound).toBe(false);
  });

  test('game selection preserves an active ad flag until it is explicitly cleared', () => {
    let state = gameReducer(initialGameState, { type: 'selectPlayerCount', count: 2 });
    for (let round = 0; round < 10; round += 1) {
      state = gameReducer(state, { type: 'finishRound', penaltyPlayer: 1 });
    }

    const selected = gameReducer(state, { type: 'selectGame', gameId: 'roulette', mode: 'manual' });
    const cleared = gameReducer(selected, { type: 'clearAdFlag' });

    expect(selected.currentGame).toBe('roulette');
    expect(selected.gameMode).toBe('manual');
    expect(selected.shouldShowAdAfterRound).toBe(true);
    expect(cleared.shouldShowAdAfterRound).toBe(false);
  });

  test('settings toggles and penalty label actions update preferences', () => {
    const withoutSound = gameReducer(initialGameState, { type: 'setSoundEnabled', enabled: false });
    const withoutVibration = gameReducer(withoutSound, { type: 'setVibrationEnabled', enabled: false });
    const labeled = gameReducer(withoutVibration, { type: 'setPenaltyLabel', label: '음료 벌칙' });

    expect(labeled.soundEnabled).toBe(false);
    expect(labeled.vibrationEnabled).toBe(false);
    expect(labeled.penaltyLabel).toBe('음료 벌칙');
  });

  test('reset session returns initial state', () => {
    const withPlayers = gameReducer(initialGameState, { type: 'selectPlayerCount', count: 3 });
    const withPenalty = gameReducer(withPlayers, { type: 'finishRound', penaltyPlayer: 1 });
    const reset = gameReducer(withPenalty, { type: 'resetSession' });

    expect(reset).toBe(initialGameState);
  });
});
