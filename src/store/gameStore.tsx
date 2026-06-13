import {
  createContext,
  type Dispatch,
  type PropsWithChildren,
  useContext,
  useMemo,
  useReducer,
} from 'react';
import { type GameId } from '@/data/games';
import { buildPlayers, createPenaltyCounts, finishRoundState, getNextPlayerIndex } from '@/services/gameEngine';

export type GameMode = 'random' | 'manual';
export type PenaltyLabel = '벌칙' | '음료 벌칙' | '미션 벌칙';

export type GameState = {
  selectedPlayerCount: number | null;
  players: number[];
  currentPlayerIndex: number;
  currentGame: GameId | null;
  gameMode: GameMode | null;
  completedRoundCount: number;
  penaltyCounts: Record<number, number>;
  shouldShowAdAfterRound: boolean;
  soundEnabled: boolean;
  vibrationEnabled: boolean;
  penaltyLabel: PenaltyLabel;
  lastPenaltyPlayer: number | null;
};

export const initialGameState: GameState = {
  selectedPlayerCount: null,
  players: [],
  currentPlayerIndex: 0,
  currentGame: null,
  gameMode: null,
  completedRoundCount: 0,
  penaltyCounts: {},
  shouldShowAdAfterRound: false,
  soundEnabled: true,
  vibrationEnabled: true,
  penaltyLabel: '벌칙',
  lastPenaltyPlayer: null,
};

export type GameAction =
  | { type: 'selectPlayerCount'; count: number }
  | { type: 'selectGame'; gameId: GameId; mode: GameMode }
  | { type: 'advanceTurn' }
  | { type: 'finishRound'; penaltyPlayer: number }
  | { type: 'clearAdFlag' }
  | { type: 'setSoundEnabled'; enabled: boolean }
  | { type: 'setVibrationEnabled'; enabled: boolean }
  | { type: 'setPenaltyLabel'; label: PenaltyLabel }
  | { type: 'resetSession' };

export function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case 'selectPlayerCount': {
      const players = buildPlayers(action.count);
      return {
        ...initialGameState,
        selectedPlayerCount: action.count,
        players,
        penaltyCounts: createPenaltyCounts(players),
        soundEnabled: state.soundEnabled,
        vibrationEnabled: state.vibrationEnabled,
        penaltyLabel: state.penaltyLabel,
      };
    }
    case 'selectGame':
      return { ...state, currentGame: action.gameId, gameMode: action.mode, shouldShowAdAfterRound: false };
    case 'advanceTurn':
      if (state.players.length === 0) {
        return state;
      }
      return { ...state, currentPlayerIndex: getNextPlayerIndex(state.currentPlayerIndex, state.players) };
    case 'finishRound': {
      if (!state.players.includes(action.penaltyPlayer)) {
        return state;
      }
      const round = finishRoundState({
        completedRoundCount: state.completedRoundCount,
        penaltyCounts: state.penaltyCounts,
        penaltyPlayer: action.penaltyPlayer,
      });
      return { ...state, ...round, lastPenaltyPlayer: action.penaltyPlayer };
    }
    case 'clearAdFlag':
      return { ...state, shouldShowAdAfterRound: false };
    case 'setSoundEnabled':
      return { ...state, soundEnabled: action.enabled };
    case 'setVibrationEnabled':
      return { ...state, vibrationEnabled: action.enabled };
    case 'setPenaltyLabel':
      return { ...state, penaltyLabel: action.label };
    case 'resetSession':
      return initialGameState;
    default:
      return state;
  }
}

const GameContext = createContext<{
  state: GameState;
  dispatch: Dispatch<GameAction>;
} | null>(null);

export function GameProvider({ children }: PropsWithChildren) {
  const [state, dispatch] = useReducer(gameReducer, initialGameState);
  const value = useMemo(() => ({ state, dispatch }), [state]);

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
}

export function useGameStore() {
  const value = useContext(GameContext);
  if (!value) {
    throw new Error('useGameStore must be used inside GameProvider');
  }
  return value;
}
