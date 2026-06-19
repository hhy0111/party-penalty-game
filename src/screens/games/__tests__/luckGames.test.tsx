import { afterEach, beforeEach, expect, jest, test } from '@jest/globals';
import { type PropsWithChildren, type ReactElement, useEffect, useState } from 'react';
import { fireEvent, waitFor } from '@testing-library/react-native';
import { router } from 'expo-router';
import { triggerWarning } from '@/services/hapticsService';
import { type GameAction, type GameState, useGameStore } from '@/store/gameStore';
import { renderWithProviders } from '@/test/render';
import { BarrelMonsterGameScreen } from '../BarrelMonsterGameScreen';
import { BombPassGameScreen } from '../BombPassGameScreen';
import { CrocodileGameScreen } from '../CrocodileGameScreen';
import { RouletteGameScreen } from '../RouletteGameScreen';

jest.mock('expo-router', () => ({
  router: {
    push: jest.fn(),
    replace: jest.fn(),
  },
}));

jest.mock('@/services/hapticsService', () => ({
  shouldTriggerHaptic: jest.fn((enabled: boolean) => enabled),
  triggerImpact: jest.fn(),
  triggerWarning: jest.fn(),
}));

const triggerWarningMock = triggerWarning as jest.MockedFunction<typeof triggerWarning>;

function SeedGameState({ actions, children }: PropsWithChildren<{ actions: GameAction[] }>) {
  const { dispatch } = useGameStore();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    actions.forEach((action) => dispatch(action));
    setReady(true);
  }, []);

  return ready ? children : null;
}

function renderWithSeededState(ui: ReactElement, actions: GameAction[] = [{ type: 'selectPlayerCount', count: 4 }]) {
  return renderWithProviders(<SeedGameState actions={actions}>{ui}</SeedGameState>);
}

function StateCapture({ onState }: { onState: (state: GameState) => void }) {
  const { state } = useGameStore();
  onState(state);
  return null;
}

function expectFinishedRoundState(state: GameState | null, penaltyPlayer: number) {
  expect(state).toMatchObject({
    lastPenaltyPlayer: penaltyPlayer,
    completedRoundCount: 1,
  });
  expect(state?.penaltyCounts[penaltyPlayer]).toBe(1);
}

beforeEach(() => {
  jest.clearAllMocks();
  jest.spyOn(Math, 'random').mockReturnValue(0);
});

afterEach(() => {
  jest.restoreAllMocks();
});

test('roulette renders a direct wheel hit zone', async () => {
  const { getByTestId, getByText, queryByText } = renderWithSeededState(<RouletteGameScreen />);

  await waitFor(() => expect(getByText('운명의 룰렛')).toBeTruthy());
  expect(getByText('현재 차례')).toBeTruthy();
  expect(getByTestId('action-stage-roulette')).toBeTruthy();
  expect(getByTestId('roulette-wheel')).toBeTruthy();
  expect(getByTestId('roulette-pointer')).toBeTruthy();
  expect(queryByText('돌리기')).toBeNull();
});
test('crocodile renders direct tooth hit zones', async () => {
  const { getByTestId, getByText, queryByText } = renderWithSeededState(<CrocodileGameScreen />);

  await waitFor(() => expect(getByText('악어 덥석')).toBeTruthy());
  expect(getByText('현재 차례')).toBeTruthy();
  expect(getByTestId('action-stage-crocodile')).toBeTruthy();
  expect(getByTestId('crocodile-mouth-open')).toBeTruthy();
  expect(getByTestId('crocodile-tooth-1')).toBeTruthy();
  expect(getByTestId('crocodile-tooth-12')).toBeTruthy();
  expect(queryByText('이빨 1')).toBeNull();
});

test('barrel monster renders direct barrel slot hit zones', async () => {
  const { getByTestId, getByText, queryByText } = renderWithSeededState(<BarrelMonsterGameScreen />);

  await waitFor(() => expect(getByText('술통 몬스터')).toBeTruthy());
  expect(getByText('현재 차례')).toBeTruthy();
  expect(getByTestId('action-stage-barrel')).toBeTruthy();
  expect(getByTestId('barrel-body')).toBeTruthy();
  expect(getByTestId('barrel-slot-1')).toBeTruthy();
  expect(getByTestId('barrel-slot-10')).toBeTruthy();
  expect(queryByText('슬롯 1')).toBeNull();
});

test('bomb pass renders a direct bomb object', async () => {
  const { getByTestId, getByText, queryByText } = renderWithSeededState(<BombPassGameScreen />);

  await waitFor(() => expect(getByText('폭탄 돌리기')).toBeTruthy());
  expect(getByText('현재 보유자')).toBeTruthy();
  expect(getByTestId('action-stage-bomb')).toBeTruthy();
  expect(getByTestId('bomb-object')).toBeTruthy();
  expect(getByTestId('bomb-hidden-timer')).toBeTruthy();
  expect(getByTestId('bomb-hidden-timer').props.children).toBe('?');
  expect(queryByText('넘기기')).toBeNull();
});

test('roulette wheel press finishes with a random penalty target', async () => {
  let latestState: GameState | null = null;
  const { getByTestId } = renderWithSeededState(
    <>
      <RouletteGameScreen />
      <StateCapture onState={(state) => {
        latestState = state;
      }}
      />
    </>,
  );

  await waitFor(() => expect(getByTestId('roulette-wheel')).toBeTruthy());
  fireEvent.press(getByTestId('roulette-wheel'));

  expect(getByTestId('roulette-selected-player-1')).toBeTruthy();
  expect(router.replace).toHaveBeenCalledWith('/result');
  await waitFor(() => expectFinishedRoundState(latestState, 1));
});


test('rapid duplicate roulette wheel press finishes only once', async () => {
  let latestState: GameState | null = null;
  const { getByTestId } = renderWithSeededState(
    <>
      <RouletteGameScreen />
      <StateCapture onState={(state) => {
        latestState = state;
      }}
      />
    </>,
  );

  await waitFor(() => expect(getByTestId('roulette-wheel')).toBeTruthy());
  fireEvent.press(getByTestId('roulette-wheel'));
  fireEvent.press(getByTestId('roulette-wheel'));

  expect(router.replace).toHaveBeenCalledTimes(1);
  await waitFor(() => expectFinishedRoundState(latestState, 1));
  expect(latestState).toMatchObject({ completedRoundCount: 1 });
});
test('crocodile danger tooth closes the mouth and finishes the round', async () => {
  let latestState: GameState | null = null;
  const { getByTestId } = renderWithSeededState(
    <>
      <CrocodileGameScreen />
      <StateCapture onState={(state) => {
        latestState = state;
      }}
      />
    </>,
  );

  await waitFor(() => expect(getByTestId('crocodile-tooth-1')).toBeTruthy());
  fireEvent.press(getByTestId('crocodile-tooth-1'));

  expect(getByTestId('crocodile-mouth-closed')).toBeTruthy();
  expect(triggerWarningMock).toHaveBeenCalledWith(true);
  expect(router.replace).toHaveBeenCalledWith('/result');
  await waitFor(() => expectFinishedRoundState(latestState, 1));
});

test('barrel monster danger slot inserts knife and finishes the round', async () => {
  let latestState: GameState | null = null;
  const { getByTestId } = renderWithSeededState(
    <>
      <BarrelMonsterGameScreen />
      <StateCapture onState={(state) => {
        latestState = state;
      }}
      />
    </>,
  );

  await waitFor(() => expect(getByTestId('barrel-slot-1')).toBeTruthy());
  fireEvent.press(getByTestId('barrel-slot-1'));

  expect(getByTestId('barrel-knife-1')).toBeTruthy();
  expect(getByTestId('barrel-monster-pop')).toBeTruthy();
  expect(triggerWarningMock).toHaveBeenCalledWith(true);
  expect(router.replace).toHaveBeenCalledWith('/result');
  await waitFor(() => expectFinishedRoundState(latestState, 1));
});

test('safe barrel slot advances turn and keeps inserted knife visible', async () => {
  let latestState: GameState | null = null;
  const { getByTestId } = renderWithSeededState(
    <>
      <BarrelMonsterGameScreen />
      <StateCapture onState={(state) => {
        latestState = state;
      }}
      />
    </>,
  );

  await waitFor(() => expect(getByTestId('barrel-slot-2')).toBeTruthy());
  fireEvent.press(getByTestId('barrel-slot-2'));

  expect(getByTestId('barrel-knife-2')).toBeTruthy();
  expect(triggerWarningMock).not.toHaveBeenCalled();
  expect(router.replace).not.toHaveBeenCalled();
  await waitFor(() => expect(latestState).toMatchObject({ currentPlayerIndex: 1 }));
});

test('rapid duplicate safe slot press advances only once', async () => {
  let latestState: GameState | null = null;
  const { getByTestId } = renderWithSeededState(
    <>
      <BarrelMonsterGameScreen />
      <StateCapture onState={(state) => {
        latestState = state;
      }}
      />
    </>,
  );

  await waitFor(() => expect(getByTestId('barrel-slot-2')).toBeTruthy());
  fireEvent.press(getByTestId('barrel-slot-2'));
  fireEvent.press(getByTestId('barrel-slot-2'));

  expect(triggerWarningMock).not.toHaveBeenCalled();
  expect(router.replace).not.toHaveBeenCalled();
  await waitFor(() => expect(latestState).toMatchObject({ currentPlayerIndex: 1 }));
});

test('safe crocodile tooth presses down and advances turn', async () => {
  let latestState: GameState | null = null;
  const { getByTestId } = renderWithSeededState(
    <>
      <CrocodileGameScreen />
      <StateCapture onState={(state) => {
        latestState = state;
      }}
      />
    </>,
  );

  await waitFor(() => expect(getByTestId('crocodile-tooth-2')).toBeTruthy());
  fireEvent.press(getByTestId('crocodile-tooth-2'));

  expect(getByTestId('crocodile-tooth-2-pressed')).toBeTruthy();
  expect(triggerWarningMock).not.toHaveBeenCalled();
  expect(router.replace).not.toHaveBeenCalled();
  await waitFor(() => expect(latestState).toMatchObject({ currentPlayerIndex: 1 }));
});

test('rapid duplicate safe crocodile tooth press advances only once', async () => {
  let latestState: GameState | null = null;
  const { getByTestId } = renderWithSeededState(
    <>
      <CrocodileGameScreen />
      <StateCapture onState={(state) => {
        latestState = state;
      }}
      />
    </>,
  );

  await waitFor(() => expect(getByTestId('crocodile-tooth-2')).toBeTruthy());
  fireEvent.press(getByTestId('crocodile-tooth-2'));
  fireEvent.press(getByTestId('crocodile-tooth-2'));

  expect(triggerWarningMock).not.toHaveBeenCalled();
  expect(router.replace).not.toHaveBeenCalled();
  await waitFor(() => expect(latestState).toMatchObject({ currentPlayerIndex: 1 }));
});

test('barrel monster passes disabled vibration setting to warning haptics', async () => {
  const { getByTestId } = renderWithSeededState(
    <BarrelMonsterGameScreen />,
    [
      { type: 'setVibrationEnabled', enabled: false },
      { type: 'selectPlayerCount', count: 4 },
    ],
  );

  await waitFor(() => expect(getByTestId('barrel-slot-1')).toBeTruthy());
  fireEvent.press(getByTestId('barrel-slot-1'));

  expect(triggerWarningMock).toHaveBeenCalledWith(false);
  expect(router.replace).toHaveBeenCalledWith('/result');
});

test('bomb object tap advances safely before finishing with the final holder', async () => {
  let latestState: GameState | null = null;
  const { getByTestId } = renderWithSeededState(
    <>
      <BombPassGameScreen />
      <StateCapture onState={(state) => {
        latestState = state;
      }}
      />
    </>,
    [{ type: 'selectPlayerCount', count: 2 }],
  );

  await waitFor(() => expect(getByTestId('bomb-hidden-timer')).toBeTruthy());
  const bomb = getByTestId('bomb-object');

  fireEvent.press(bomb);

  expect(triggerWarningMock).not.toHaveBeenCalled();
  expect(router.replace).not.toHaveBeenCalled();
  await waitFor(() => expect(latestState).toMatchObject({ currentPlayerIndex: 1 }));

  fireEvent.press(bomb);
  await waitFor(() => expect(latestState).toMatchObject({ currentPlayerIndex: 0 }));
  fireEvent.press(bomb);
  await waitFor(() => expect(latestState).toMatchObject({ currentPlayerIndex: 1 }));
  fireEvent.press(bomb);

  expect(triggerWarningMock).toHaveBeenCalledWith(true);
  expect(router.replace).toHaveBeenCalledWith('/result');
  await waitFor(() => expectFinishedRoundState(latestState, 2));
});

test('rapid duplicate bomb object tap advances only once', async () => {
  let latestState: GameState | null = null;
  const { getByTestId } = renderWithSeededState(
    <>
      <BombPassGameScreen />
      <StateCapture onState={(state) => {
        latestState = state;
      }}
      />
    </>,
    [{ type: 'selectPlayerCount', count: 2 }],
  );

  await waitFor(() => expect(getByTestId('bomb-object')).toBeTruthy());
  fireEvent.press(getByTestId('bomb-object'));
  fireEvent.press(getByTestId('bomb-object'));

  expect(triggerWarningMock).not.toHaveBeenCalled();
  expect(router.replace).not.toHaveBeenCalled();
  await waitFor(() => expect(latestState).toMatchObject({ currentPlayerIndex: 1 }));
});

test('duplicate bomb press near warning transition advances once', async () => {
  let latestState: GameState | null = null;
  const { getByTestId } = renderWithSeededState(
    <>
      <BombPassGameScreen />
      <StateCapture onState={(state) => {
        latestState = state;
      }}
      />
    </>,
    [{ type: 'selectPlayerCount', count: 2 }],
  );

  await waitFor(() => expect(getByTestId('bomb-hidden-timer')).toBeTruthy());

  fireEvent.press(getByTestId('bomb-object'));
  await waitFor(() => expect(latestState).toMatchObject({ currentPlayerIndex: 1 }));

  fireEvent.press(getByTestId('bomb-object'));
  fireEvent.press(getByTestId('bomb-object'));

  expect(triggerWarningMock).not.toHaveBeenCalled();
  expect(router.replace).not.toHaveBeenCalled();
  await waitFor(() => expect(latestState).toMatchObject({ currentPlayerIndex: 0 }));
});

test('duplicate final bomb press does not double-finish', async () => {
  let latestState: GameState | null = null;
  const { getByTestId } = renderWithSeededState(
    <>
      <BombPassGameScreen />
      <StateCapture onState={(state) => {
        latestState = state;
      }}
      />
    </>,
    [{ type: 'selectPlayerCount', count: 2 }],
  );

  await waitFor(() => expect(getByTestId('bomb-hidden-timer')).toBeTruthy());
  const bomb = getByTestId('bomb-object');

  fireEvent.press(bomb);
  await waitFor(() => expect(latestState).toMatchObject({ currentPlayerIndex: 1 }));
  fireEvent.press(bomb);
  await waitFor(() => expect(latestState).toMatchObject({ currentPlayerIndex: 0 }));
  fireEvent.press(bomb);
  await waitFor(() => expect(latestState).toMatchObject({ currentPlayerIndex: 1 }));

  fireEvent.press(bomb);
  fireEvent.press(bomb);

  expect(triggerWarningMock).toHaveBeenCalledTimes(1);
  expect(router.replace).toHaveBeenCalledTimes(1);
  await waitFor(() => expectFinishedRoundState(latestState, 2));
  expect(latestState).toMatchObject({ completedRoundCount: 1 });
});
