import { afterEach, beforeEach, expect, jest, test } from '@jest/globals';
import { type PropsWithChildren, type ReactElement, useEffect, useState } from 'react';
import { act, fireEvent, waitFor } from '@testing-library/react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { type GameAction, type GameState, type PenaltyLabel, useGameStore } from '@/store/gameStore';
import { renderWithProviders } from '@/test/render';
import { AgeNoticeScreen } from '../AgeNoticeScreen';
import { AdBreakScreen } from '../AdBreakScreen';
import { GameIntroScreen } from '../GameIntroScreen';
import { GameListScreen } from '../GameListScreen';
import { GameModeSelectScreen } from '../GameModeSelectScreen';
import { PlayerCountScreen } from '../PlayerCountScreen';
import { ResultScreen } from '../ResultScreen';
import { SettingsScreen } from '../SettingsScreen';

jest.mock('expo-router', () => ({
  router: {
    push: jest.fn(),
    replace: jest.fn(),
  },
  useLocalSearchParams: jest.fn(() => ({})),
}));

function SeedGameState({ actions, children }: PropsWithChildren<{ actions: GameAction[] }>) {
  const { dispatch } = useGameStore();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    actions.forEach((action) => dispatch(action));
    setReady(true);
  }, []);

  return ready ? children : null;
}

function renderWithSeededState(ui: ReactElement, actions: GameAction[]) {
  return renderWithProviders(<SeedGameState actions={actions}>{ui}</SeedGameState>);
}

function adGateActions(): GameAction[] {
  return [
    { type: 'selectPlayerCount', count: 4 },
    { type: 'finishRound', penaltyPlayer: 1 },
    { type: 'finishRound', penaltyPlayer: 2 },
    { type: 'finishRound', penaltyPlayer: 3 },
    { type: 'finishRound', penaltyPlayer: 4 },
    { type: 'finishRound', penaltyPlayer: 1 },
    { type: 'finishRound', penaltyPlayer: 2 },
    { type: 'finishRound', penaltyPlayer: 3 },
    { type: 'finishRound', penaltyPlayer: 4 },
    { type: 'finishRound', penaltyPlayer: 1 },
    { type: 'finishRound', penaltyPlayer: 2 },
  ];
}

function StateCapture({ onState }: { onState: (state: GameState) => void }) {
  const { state } = useGameStore();
  onState(state);
  return null;
}

beforeEach(() => {
  jest.clearAllMocks();
  jest.restoreAllMocks();
  jest.mocked(useLocalSearchParams).mockReturnValue({});
  jest.useRealTimers();
});

afterEach(() => {
  jest.useRealTimers();
});

test('age notice shows safety copy', () => {
  const { getByText } = renderWithProviders(<AgeNoticeScreen />);
  expect(getByText('이 앱은 벌칙 대상을 정하는 파티 게임입니다.')).toBeTruthy();
  expect(getByText('미성년자는 이용할 수 없습니다.')).toBeTruthy();
});

test('player count screen shows only count buttons from 2 to 10', () => {
  const { getByText, queryByText } = renderWithProviders(<PlayerCountScreen />);
  expect(getByText('몇 명이서 할까요?')).toBeTruthy();
  expect(getByText('2명')).toBeTruthy();
  expect(getByText('10명')).toBeTruthy();
  expect(queryByText('이름')).toBeNull();
});

test('player count routes to game mode when selecting a count', () => {
  const { getByText } = renderWithProviders(<PlayerCountScreen />);

  fireEvent.press(getByText('4명'));

  expect(router.push).toHaveBeenCalledWith('/game-mode');
});

test('player count screen routes only to ad break while ad gate is active', async () => {
  const { getByText, queryByText } = renderWithSeededState(<PlayerCountScreen />, adGateActions());

  await waitFor(() => expect(getByText('광고 확인이 필요해요')).toBeTruthy());

  expect(getByText('10라운드마다 광고를 보고 참가자를 다시 선택할 수 있어요.')).toBeTruthy();
  expect(queryByText('2명')).toBeNull();
  expect(queryByText('10명')).toBeNull();

  fireEvent.press(getByText('광고 보러 가기'));

  expect(router.push).toHaveBeenCalledTimes(1);
  expect(router.push).toHaveBeenCalledWith('/ad-break');
});

test('game mode screen shows random and manual choices', async () => {
  const { getByText } = renderWithSeededState(<GameModeSelectScreen />, [{ type: 'selectPlayerCount', count: 4 }]);

  await waitFor(() => expect(getByText('랜덤 게임 선택')).toBeTruthy());

  expect(getByText('랜덤 게임 선택')).toBeTruthy();
  expect(getByText('게임 직접 선택')).toBeTruthy();
});

test('game mode screen guards when participants are missing', () => {
  const { getByText, queryByText } = renderWithProviders(<GameModeSelectScreen />);

  expect(getByText('참가자 수를 먼저 선택해주세요.')).toBeTruthy();
  expect(queryByText('랜덤 게임 선택')).toBeNull();

  fireEvent.press(getByText('참가자 수 선택하기'));

  expect(router.push).toHaveBeenCalledWith('/player-count');
});

test('game mode manual choice routes to game list', async () => {
  const { getByText } = renderWithSeededState(<GameModeSelectScreen />, [{ type: 'selectPlayerCount', count: 4 }]);

  await waitFor(() => expect(getByText('게임 직접 선택')).toBeTruthy());
  fireEvent.press(getByText('게임 직접 선택'));

  expect(router.push).toHaveBeenCalledWith('/game-list');
});

test('game mode settings entry routes to settings', async () => {
  const { getByText } = renderWithSeededState(<GameModeSelectScreen />, [{ type: 'selectPlayerCount', count: 4 }]);

  await waitFor(() => expect(getByText('설정')).toBeTruthy());
  fireEvent.press(getByText('설정'));

  expect(router.push).toHaveBeenCalledWith('/settings');
});

test('game mode screen routes only to ad break while ad gate is active', async () => {
  const { getByText, queryByText } = renderWithSeededState(<GameModeSelectScreen />, adGateActions());

  await waitFor(() => expect(getByText('광고 확인이 필요해요')).toBeTruthy());

  expect(getByText('10라운드마다 광고를 본 뒤 계속할 수 있어요.')).toBeTruthy();
  expect(queryByText('랜덤 게임 선택')).toBeNull();
  expect(queryByText('게임 직접 선택')).toBeNull();

  fireEvent.press(getByText('광고 보러 가기'));

  expect(router.push).toHaveBeenCalledTimes(1);
  expect(router.push).toHaveBeenCalledWith('/ad-break');
});

test('result screen emphasizes penalty target from completed round state', async () => {
  const { getByText } = renderWithSeededState(<ResultScreen />, [
    { type: 'selectPlayerCount', count: 4 },
    { type: 'finishRound', penaltyPlayer: 3 },
    { type: 'finishRound', penaltyPlayer: 3 },
  ]);

  await waitFor(() => expect(getByText('벌칙 대상')).toBeTruthy());
  expect(getByText('벌칙 대상')).toBeTruthy();
  expect(getByText('3번')).toBeTruthy();
  expect(getByText('1번: 0회')).toBeTruthy();
  expect(getByText('2번: 0회')).toBeTruthy();
  expect(getByText('3번: 2회')).toBeTruthy();
  expect(getByText('4번: 0회')).toBeTruthy();
});

test('result screen uses the selected penalty label', async () => {
  const { getByText } = renderWithSeededState(<ResultScreen />, [
    { type: 'setPenaltyLabel', label: '음료 벌칙' as PenaltyLabel },
    { type: 'selectPlayerCount', count: 3 },
    { type: 'finishRound', penaltyPlayer: 2 },
  ]);

  await waitFor(() => expect(getByText('음료 벌칙 대상')).toBeTruthy());

  expect(getByText('2번')).toBeTruthy();
});

test('result screen shows no-session fallback without fabricating a target', () => {
  const { getByText, queryByText } = renderWithProviders(<ResultScreen />);

  expect(getByText('결과를 표시할 참가자가 없습니다.')).toBeTruthy();
  expect(queryByText('1번')).toBeNull();

  fireEvent.press(getByText('참가자 수 선택하기'));

  expect(router.push).toHaveBeenCalledWith('/player-count');
});

test('result screen does not fabricate a target before any round finishes', async () => {
  const { getByText, queryByText } = renderWithSeededState(<ResultScreen />, [
    { type: 'selectPlayerCount', count: 3 },
  ]);

  await waitFor(() => expect(getByText('결과를 표시할 참가자가 없습니다.')).toBeTruthy());

  expect(queryByText('벌칙 대상')).toBeNull();
  expect(queryByText('1번')).toBeNull();
});

test('result participant reset routes without clearing preferences', async () => {
  let latestState: GameState | null = null;
  const { getByText } = renderWithSeededState(
    <>
      <ResultScreen />
      <StateCapture onState={(state) => {
        latestState = state;
      }}
      />
    </>,
    [
      { type: 'setSoundEnabled', enabled: false },
      { type: 'setVibrationEnabled', enabled: false },
      { type: 'setPenaltyLabel', label: '음료 벌칙' as PenaltyLabel },
      { type: 'selectPlayerCount', count: 3 },
      { type: 'finishRound', penaltyPlayer: 2 },
    ],
  );

  await waitFor(() => expect(getByText('참가자 수 다시 선택')).toBeTruthy());
  fireEvent.press(getByText('참가자 수 다시 선택'));

  expect(router.push).toHaveBeenCalledWith('/player-count');
  expect(latestState).toMatchObject({
    selectedPlayerCount: 3,
    soundEnabled: false,
    vibrationEnabled: false,
    penaltyLabel: '음료 벌칙',
  });
});

test('result next round in random mode selects a next game before routing to intro', async () => {
  jest.spyOn(Math, 'random').mockReturnValue(0);
  let latestState: GameState | null = null;
  const { getAllByRole } = renderWithSeededState(
    <>
      <ResultScreen />
      <StateCapture onState={(state) => {
        latestState = state;
      }}
      />
    </>,
    [
      { type: 'selectPlayerCount', count: 4 },
      { type: 'selectGame', gameId: 'roulette', mode: 'random' },
      { type: 'finishRound', penaltyPlayer: 2 },
    ],
  );

  await waitFor(() => expect(getAllByRole('button')).toHaveLength(3));
  fireEvent.press(getAllByRole('button')[0]);

  await waitFor(() => expect(latestState).toMatchObject({ currentGame: 'crocodile', gameMode: 'random' }));
  expect(router.push).toHaveBeenCalledWith('/game-intro');
});

test('result next round routes to ad break when the ad flag is set', async () => {
  const { getAllByRole } = renderWithSeededState(
    <ResultScreen />,
    [
      { type: 'selectPlayerCount', count: 4 },
      { type: 'selectGame', gameId: 'roulette', mode: 'random' },
      { type: 'finishRound', penaltyPlayer: 1 },
      { type: 'finishRound', penaltyPlayer: 2 },
      { type: 'finishRound', penaltyPlayer: 3 },
      { type: 'finishRound', penaltyPlayer: 4 },
      { type: 'finishRound', penaltyPlayer: 1 },
      { type: 'finishRound', penaltyPlayer: 2 },
      { type: 'finishRound', penaltyPlayer: 3 },
      { type: 'finishRound', penaltyPlayer: 4 },
      { type: 'finishRound', penaltyPlayer: 1 },
      { type: 'finishRound', penaltyPlayer: 2 },
    ],
  );

  await waitFor(() => expect(getAllByRole('button')).toHaveLength(3));
  fireEvent.press(getAllByRole('button')[0]);

  expect(router.push).toHaveBeenCalledWith('/ad-break');
});

test('result game reselect routes to ad break without clearing the ad flag when set', async () => {
  let latestState: GameState | null = null;
  const { getAllByRole } = renderWithSeededState(
    <>
      <ResultScreen />
      <StateCapture onState={(state) => {
        latestState = state;
      }}
      />
    </>,
    [
      { type: 'selectPlayerCount', count: 4 },
      { type: 'selectGame', gameId: 'roulette', mode: 'manual' },
      { type: 'finishRound', penaltyPlayer: 1 },
      { type: 'finishRound', penaltyPlayer: 2 },
      { type: 'finishRound', penaltyPlayer: 3 },
      { type: 'finishRound', penaltyPlayer: 4 },
      { type: 'finishRound', penaltyPlayer: 1 },
      { type: 'finishRound', penaltyPlayer: 2 },
      { type: 'finishRound', penaltyPlayer: 3 },
      { type: 'finishRound', penaltyPlayer: 4 },
      { type: 'finishRound', penaltyPlayer: 1 },
      { type: 'finishRound', penaltyPlayer: 2 },
    ],
  );

  await waitFor(() => expect(latestState).toMatchObject({ shouldShowAdAfterRound: true }));
  fireEvent.press(getAllByRole('button')[1]);

  expect(router.push).toHaveBeenCalledWith('/ad-break');
  expect(latestState).toMatchObject({ shouldShowAdAfterRound: true });
});

test('result participant reset skips the ad gate and clears the ad flag when set', async () => {
  let latestState: GameState | null = null;
  const { getAllByRole } = renderWithSeededState(
    <>
      <ResultScreen />
      <StateCapture onState={(state) => {
        latestState = state;
      }}
      />
    </>,
    [
      { type: 'selectPlayerCount', count: 4 },
      { type: 'selectGame', gameId: 'roulette', mode: 'manual' },
      { type: 'finishRound', penaltyPlayer: 1 },
      { type: 'finishRound', penaltyPlayer: 2 },
      { type: 'finishRound', penaltyPlayer: 3 },
      { type: 'finishRound', penaltyPlayer: 4 },
      { type: 'finishRound', penaltyPlayer: 1 },
      { type: 'finishRound', penaltyPlayer: 2 },
      { type: 'finishRound', penaltyPlayer: 3 },
      { type: 'finishRound', penaltyPlayer: 4 },
      { type: 'finishRound', penaltyPlayer: 1 },
      { type: 'finishRound', penaltyPlayer: 2 },
    ],
  );

  await waitFor(() => expect(latestState).toMatchObject({ shouldShowAdAfterRound: true }));
  fireEvent.press(getAllByRole('button')[2]);

  expect(router.push).toHaveBeenCalledWith('/player-count');
  await waitFor(() => expect(latestState).toMatchObject({ shouldShowAdAfterRound: false }));
});

test('ad break screen uses friendly opt-in copy', () => {
  const { getByText } = renderWithProviders(<AdBreakScreen />);
  expect(getByText('10판 달렸습니다!')).toBeTruthy();
  expect(getByText('좋아, 보고 계속하기')).toBeTruthy();
});

test('ad break continue button routes after clearing the ad flag', async () => {
  let latestState: GameState | null = null;
  const { getByText } = renderWithSeededState(
    <>
      <AdBreakScreen />
      <StateCapture onState={(state) => {
        latestState = state;
      }}
      />
    </>,
    [
      { type: 'selectPlayerCount', count: 4 },
      { type: 'selectGame', gameId: 'roulette', mode: 'random' },
      { type: 'finishRound', penaltyPlayer: 1 },
      { type: 'finishRound', penaltyPlayer: 2 },
      { type: 'finishRound', penaltyPlayer: 3 },
      { type: 'finishRound', penaltyPlayer: 4 },
      { type: 'finishRound', penaltyPlayer: 1 },
      { type: 'finishRound', penaltyPlayer: 2 },
      { type: 'finishRound', penaltyPlayer: 3 },
      { type: 'finishRound', penaltyPlayer: 4 },
      { type: 'finishRound', penaltyPlayer: 1 },
      { type: 'finishRound', penaltyPlayer: 2 },
    ],
  );

  await waitFor(() => expect(getByText('좋아, 보고 계속하기')).toBeTruthy());
  expect(latestState).toMatchObject({ shouldShowAdAfterRound: true });

  fireEvent.press(getByText('좋아, 보고 계속하기'));

  await waitFor(() => expect(latestState).toMatchObject({ shouldShowAdAfterRound: false }));
  expect(router.push).toHaveBeenCalledWith('/game-intro');
});

test('ad break continue button shows mock loading before routing random mode', async () => {
  jest.useFakeTimers();
  jest.spyOn(Math, 'random').mockReturnValue(0);
  let latestState: GameState | null = null;
  const { getAllByRole, getByText } = renderWithSeededState(
    <>
      <AdBreakScreen />
      <StateCapture onState={(state) => {
        latestState = state;
      }}
      />
    </>,
    [
      { type: 'selectPlayerCount', count: 4 },
      { type: 'selectGame', gameId: 'roulette', mode: 'random' },
      { type: 'finishRound', penaltyPlayer: 1 },
      { type: 'finishRound', penaltyPlayer: 2 },
      { type: 'finishRound', penaltyPlayer: 3 },
      { type: 'finishRound', penaltyPlayer: 4 },
      { type: 'finishRound', penaltyPlayer: 1 },
      { type: 'finishRound', penaltyPlayer: 2 },
      { type: 'finishRound', penaltyPlayer: 3 },
      { type: 'finishRound', penaltyPlayer: 4 },
      { type: 'finishRound', penaltyPlayer: 1 },
      { type: 'finishRound', penaltyPlayer: 2 },
    ],
  );

  await waitFor(() => expect(getAllByRole('button')).toHaveLength(3));
  fireEvent.press(getAllByRole('button')[0]);

  expect(getByText('광고 준비 중...')).toBeTruthy();
  expect(router.push).not.toHaveBeenCalled();

  act(() => {
    jest.runOnlyPendingTimers();
  });

  await waitFor(() => expect(latestState).toMatchObject({
    currentGame: 'crocodile',
    gameMode: 'random',
    shouldShowAdAfterRound: false,
  }));
  expect(router.push).toHaveBeenCalledWith('/game-intro');
});

test('ad break continue button clears the ad flag and routes manual mode after mock loading', async () => {
  jest.useFakeTimers();
  let latestState: GameState | null = null;
  const { getAllByRole } = renderWithSeededState(
    <>
      <AdBreakScreen />
      <StateCapture onState={(state) => {
        latestState = state;
      }}
      />
    </>,
    [
      { type: 'selectPlayerCount', count: 4 },
      { type: 'selectGame', gameId: 'roulette', mode: 'manual' },
      { type: 'finishRound', penaltyPlayer: 1 },
      { type: 'finishRound', penaltyPlayer: 2 },
      { type: 'finishRound', penaltyPlayer: 3 },
      { type: 'finishRound', penaltyPlayer: 4 },
      { type: 'finishRound', penaltyPlayer: 1 },
      { type: 'finishRound', penaltyPlayer: 2 },
      { type: 'finishRound', penaltyPlayer: 3 },
      { type: 'finishRound', penaltyPlayer: 4 },
      { type: 'finishRound', penaltyPlayer: 1 },
      { type: 'finishRound', penaltyPlayer: 2 },
    ],
  );

  await waitFor(() => expect(latestState).toMatchObject({ shouldShowAdAfterRound: true }));
  fireEvent.press(getAllByRole('button')[0]);

  act(() => {
    jest.runOnlyPendingTimers();
  });

  await waitFor(() => expect(latestState).toMatchObject({
    currentGame: 'roulette',
    gameMode: 'manual',
    shouldShowAdAfterRound: false,
  }));
  expect(router.push).toHaveBeenCalledWith('/game-list');
});

test('ad break continue button clears the ad flag and routes to player count for participant reset intent', async () => {
  jest.useFakeTimers();
  jest.mocked(useLocalSearchParams).mockReturnValue({ next: 'player-count' });
  let latestState: GameState | null = null;
  const { getAllByRole } = renderWithSeededState(
    <>
      <AdBreakScreen />
      <StateCapture onState={(state) => {
        latestState = state;
      }}
      />
    </>,
    [
      { type: 'selectPlayerCount', count: 4 },
      { type: 'selectGame', gameId: 'roulette', mode: 'manual' },
      { type: 'finishRound', penaltyPlayer: 1 },
      { type: 'finishRound', penaltyPlayer: 2 },
      { type: 'finishRound', penaltyPlayer: 3 },
      { type: 'finishRound', penaltyPlayer: 4 },
      { type: 'finishRound', penaltyPlayer: 1 },
      { type: 'finishRound', penaltyPlayer: 2 },
      { type: 'finishRound', penaltyPlayer: 3 },
      { type: 'finishRound', penaltyPlayer: 4 },
      { type: 'finishRound', penaltyPlayer: 1 },
      { type: 'finishRound', penaltyPlayer: 2 },
    ],
  );

  await waitFor(() => expect(latestState).toMatchObject({ shouldShowAdAfterRound: true }));
  fireEvent.press(getAllByRole('button')[0]);

  act(() => {
    jest.runOnlyPendingTimers();
  });

  await waitFor(() => expect(latestState).toMatchObject({ shouldShowAdAfterRound: false }));
  expect(router.push).toHaveBeenCalledWith('/player-count');
});

test('ad break participant reset action leaves without showing an ad', async () => {
  let latestState: GameState | null = null;
  const { getAllByRole } = renderWithSeededState(
    <>
      <AdBreakScreen />
      <StateCapture onState={(state) => {
        latestState = state;
      }}
      />
    </>,
    [
      { type: 'selectPlayerCount', count: 4 },
      { type: 'selectGame', gameId: 'roulette', mode: 'manual' },
      { type: 'finishRound', penaltyPlayer: 1 },
      { type: 'finishRound', penaltyPlayer: 2 },
      { type: 'finishRound', penaltyPlayer: 3 },
      { type: 'finishRound', penaltyPlayer: 4 },
      { type: 'finishRound', penaltyPlayer: 1 },
      { type: 'finishRound', penaltyPlayer: 2 },
      { type: 'finishRound', penaltyPlayer: 3 },
      { type: 'finishRound', penaltyPlayer: 4 },
      { type: 'finishRound', penaltyPlayer: 1 },
      { type: 'finishRound', penaltyPlayer: 2 },
    ],
  );

  await waitFor(() => expect(latestState).toMatchObject({ shouldShowAdAfterRound: true }));
  await waitFor(() => expect(getAllByRole('button')).toHaveLength(3));

  fireEvent.press(getAllByRole('button')[1]);

  await waitFor(() => expect(latestState).toMatchObject({ shouldShowAdAfterRound: false }));
  expect(router.push).toHaveBeenCalledWith('/player-count');
});

test('ad break continue button ignores double press before mock loading commits', async () => {
  jest.useFakeTimers();
  const { getAllByRole } = renderWithSeededState(
    <AdBreakScreen />,
    [
      { type: 'selectPlayerCount', count: 4 },
      { type: 'selectGame', gameId: 'roulette', mode: 'manual' },
      { type: 'finishRound', penaltyPlayer: 1 },
      { type: 'finishRound', penaltyPlayer: 2 },
      { type: 'finishRound', penaltyPlayer: 3 },
      { type: 'finishRound', penaltyPlayer: 4 },
      { type: 'finishRound', penaltyPlayer: 1 },
      { type: 'finishRound', penaltyPlayer: 2 },
      { type: 'finishRound', penaltyPlayer: 3 },
      { type: 'finishRound', penaltyPlayer: 4 },
      { type: 'finishRound', penaltyPlayer: 1 },
      { type: 'finishRound', penaltyPlayer: 2 },
    ],
  );

  await waitFor(() => expect(getAllByRole('button')).toHaveLength(3));
  const button = getAllByRole('button')[0];

  act(() => {
    fireEvent.press(button);
    fireEvent.press(button);
  });

  act(() => {
    jest.runOnlyPendingTimers();
  });

  await waitFor(() => expect(router.push).toHaveBeenCalledTimes(1));
  expect(router.push).toHaveBeenCalledWith('/game-list');
});

test('ad break continue button does not route after unmount before mock loading completes', async () => {
  jest.useFakeTimers();
  const { getAllByRole, unmount } = renderWithSeededState(
    <AdBreakScreen />,
    [
      { type: 'selectPlayerCount', count: 4 },
      { type: 'selectGame', gameId: 'roulette', mode: 'manual' },
      { type: 'finishRound', penaltyPlayer: 1 },
      { type: 'finishRound', penaltyPlayer: 2 },
      { type: 'finishRound', penaltyPlayer: 3 },
      { type: 'finishRound', penaltyPlayer: 4 },
      { type: 'finishRound', penaltyPlayer: 1 },
      { type: 'finishRound', penaltyPlayer: 2 },
      { type: 'finishRound', penaltyPlayer: 3 },
      { type: 'finishRound', penaltyPlayer: 4 },
      { type: 'finishRound', penaltyPlayer: 1 },
      { type: 'finishRound', penaltyPlayer: 2 },
    ],
  );

  await waitFor(() => expect(getAllByRole('button')).toHaveLength(3));
  fireEvent.press(getAllByRole('button')[0]);

  unmount();

  act(() => {
    jest.runOnlyPendingTimers();
  });

  expect(router.push).not.toHaveBeenCalled();
});

test('game list renders games from shared game data', async () => {
  const { getAllByRole } = renderWithSeededState(<GameListScreen />, [{ type: 'selectPlayerCount', count: 4 }]);

  await waitFor(() => expect(getAllByRole('button')).toHaveLength(8));
});

test('game list back action returns to game mode selection', async () => {
  const { getByLabelText } = renderWithSeededState(<GameListScreen />, [{ type: 'selectPlayerCount', count: 4 }]);

  await waitFor(() => expect(getByLabelText('게임 방식 선택으로 돌아가기')).toBeTruthy());
  fireEvent.press(getByLabelText('게임 방식 선택으로 돌아가기'));

  expect(router.push).toHaveBeenCalledWith('/game-mode');
});

test('game list selects roulette and routes to intro', async () => {
  const { getByText } = renderWithSeededState(<GameListScreen />, [{ type: 'selectPlayerCount', count: 4 }]);

  await waitFor(() => expect(getByText('운명의 룰렛')).toBeTruthy());
  fireEvent.press(getByText('운명의 룰렛'));

  expect(router.push).toHaveBeenCalledWith('/game-intro');
});

test('game list moves between touch pages', async () => {
  const { getByLabelText, getByText, queryByText } = renderWithSeededState(<GameListScreen />, [{ type: 'selectPlayerCount', count: 4 }]);

  await waitFor(() => expect(getByText('운명의 룰렛')).toBeTruthy());
  expect(queryByText('왕 뽑기')).toBeNull();

  fireEvent.press(getByLabelText('다음 게임 목록'));

  await waitFor(() => expect(getByText('왕 뽑기')).toBeTruthy());
  expect(queryByText('운명의 룰렛')).toBeNull();

  fireEvent.press(getByLabelText('이전 게임 목록'));

  await waitFor(() => expect(getByText('운명의 룰렛')).toBeTruthy());
});

test('game list routes only to ad break while ad gate is active', async () => {
  const { getByText, queryByText } = renderWithSeededState(<GameListScreen />, adGateActions());

  await waitFor(() => expect(getByText('광고 확인이 필요해요')).toBeTruthy());

  expect(getByText('10라운드마다 광고를 본 뒤 게임을 다시 선택할 수 있어요.')).toBeTruthy();
  expect(queryByText('운명의 룰렛')).toBeNull();

  fireEvent.press(getByText('광고 보러 가기'));

  expect(router.push).toHaveBeenCalledTimes(1);
  expect(router.push).toHaveBeenCalledWith('/ad-break');
});

test('game intro fallback can return to game mode', () => {
  const { getByText } = renderWithProviders(<GameIntroScreen />);

  fireEvent.press(getByText('게임 선택으로 돌아가기'));

  expect(router.replace).toHaveBeenCalledWith('/game-mode');
});

test('game intro sends users back when participants are missing', async () => {
  const { getByText, queryByText } = renderWithSeededState(<GameIntroScreen />, [
    { type: 'selectGame', gameId: 'roulette', mode: 'manual' },
  ]);

  await waitFor(() => expect(getByText('참가자를 먼저 선택해주세요.')).toBeTruthy());
  expect(queryByText('운명의 룰렛')).toBeNull();

  fireEvent.press(getByText('참가자 선택하기'));

  expect(router.push).toHaveBeenCalledWith('/player-count');
});

test('game intro blocks game start and routes to ad break when ad flag is set', async () => {
  const { getByText, queryByRole, queryByText } = renderWithSeededState(<GameIntroScreen />, [
    { type: 'selectPlayerCount', count: 4 },
    { type: 'selectGame', gameId: 'roulette', mode: 'manual' },
    { type: 'finishRound', penaltyPlayer: 1 },
    { type: 'finishRound', penaltyPlayer: 2 },
    { type: 'finishRound', penaltyPlayer: 3 },
    { type: 'finishRound', penaltyPlayer: 4 },
    { type: 'finishRound', penaltyPlayer: 1 },
    { type: 'finishRound', penaltyPlayer: 2 },
    { type: 'finishRound', penaltyPlayer: 3 },
    { type: 'finishRound', penaltyPlayer: 4 },
    { type: 'finishRound', penaltyPlayer: 1 },
    { type: 'finishRound', penaltyPlayer: 2 },
  ]);

  await waitFor(() => expect(getByText('광고 확인이 필요해요')).toBeTruthy());
  expect(queryByText('운명의 룰렛')).toBeNull();
  expect(queryByRole('button', { name: '운명의 룰렛 시작하기' })).toBeNull();

  fireEvent.press(getByText('광고 보고 계속하기'));

  expect(router.push).not.toHaveBeenCalledWith('/games/roulette');
  expect(router.push).toHaveBeenCalledWith('/ad-break');
});

test('settings screen shows preference controls and guide copy', () => {
  const { getByText } = renderWithProviders(<SettingsScreen />);

  expect(getByText('효과음')).toBeTruthy();
  expect(getByText('진동')).toBeTruthy();
  expect(getByText('광고 제거 구매 영역')).toBeTruthy();
  expect(getByText('이용 안내')).toBeTruthy();
  expect(getByText('참가자 이름 없이 번호로만 진행합니다.')).toBeTruthy();
});

test('settings controls update toggles and penalty label choice', () => {
  const { getByLabelText, getByRole, getByText } = renderWithProviders(<SettingsScreen />);

  expect(getByLabelText('효과음').props.value).toBe(true);
  fireEvent(getByLabelText('효과음'), 'valueChange', false);
  expect(getByLabelText('효과음').props.value).toBe(false);

  fireEvent.press(getByText('음료 벌칙'));
  expect(getByRole('button', { name: '음료 벌칙' }).props.accessibilityState).toEqual({ selected: true });
});
