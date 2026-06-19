import { afterEach, beforeEach, expect, jest, test } from '@jest/globals';
import { type PropsWithChildren, type ReactElement, useEffect, useState } from 'react';
import { act, fireEvent, waitFor } from '@testing-library/react-native';
import { router } from 'expo-router';
import { type GameAction, type GameState, useGameStore } from '@/store/gameStore';
import { renderWithProviders } from '@/test/render';
import { ReactionGameScreen } from '../ReactionGameScreen';

jest.mock('expo-router', () => ({
  router: {
    push: jest.fn(),
    replace: jest.fn(),
  },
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

function renderWithSeededState(ui: ReactElement, actions: GameAction[] = [{ type: 'selectPlayerCount', count: 2 }]) {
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
  jest.useFakeTimers();
  jest.clearAllMocks();
  jest.spyOn(Math, 'random').mockReturnValue(0);
});

afterEach(() => {
  act(() => {
    jest.runOnlyPendingTimers();
  });
  jest.useRealTimers();
  jest.restoreAllMocks();
});

test('reaction touch renders waiting status and participant buttons', async () => {
  const { getByTestId, getByText } = renderWithSeededState(<ReactionGameScreen />);

  await waitFor(() => expect(getByText('반응속도 터치')).toBeTruthy());
  expect(getByText('아직!')).toBeTruthy();
  expect(getByText('1번')).toBeTruthy();
  expect(getByText('2번')).toBeTruthy();
  expect(getByTestId('game-stage-reaction')).toBeTruthy();
  expect(getByTestId('game-effect-reaction')).toBeTruthy();
  expect(getByTestId('game-art-reaction')).toBeTruthy();
});

test('early tap during waiting immediately finishes that participant', async () => {
  let latestState: GameState | null = null;
  const { getByText } = renderWithSeededState(
    <>
      <ReactionGameScreen />
      <StateCapture onState={(state) => {
        latestState = state;
      }}
      />
    </>,
  );

  await waitFor(() => expect(getByText('아직!')).toBeTruthy());
  fireEvent.press(getByText('2번'));

  expect(router.replace).toHaveBeenCalledWith('/result');
  await waitFor(() => expectFinishedRoundState(latestState, 2));
});

test('after signal the last participant to tap is the penalty target', async () => {
  let latestState: GameState | null = null;
  const { getByText } = renderWithSeededState(
    <>
      <ReactionGameScreen />
      <StateCapture onState={(state) => {
        latestState = state;
      }}
      />
    </>,
  );

  await waitFor(() => expect(getByText('아직!')).toBeTruthy());

  act(() => {
    jest.advanceTimersByTime(1000);
  });

  await waitFor(() => expect(getByText('지금!')).toBeTruthy());
  fireEvent.press(getByText('1번'));
  fireEvent.press(getByText('2번'));

  expect(router.replace).toHaveBeenCalledWith('/result');
  await waitFor(() => expectFinishedRoundState(latestState, 2));
});

test('rapid valid taps before an intermediate render penalize the last participant', async () => {
  let latestState: GameState | null = null;
  const { getByText } = renderWithSeededState(
    <>
      <ReactionGameScreen />
      <StateCapture onState={(state) => {
        latestState = state;
      }}
      />
    </>,
  );

  await waitFor(() => expect(getByText('아직!')).toBeTruthy());

  act(() => {
    jest.advanceTimersByTime(1000);
  });

  await waitFor(() => expect(getByText('지금!')).toBeTruthy());

  act(() => {
    fireEvent.press(getByText('1번'));
    fireEvent.press(getByText('2번'));
  });

  expect(router.replace).toHaveBeenCalledWith('/result');
  await waitFor(() => expectFinishedRoundState(latestState, 2));
});

test('timeout after signal penalizes the first missing participant', async () => {
  let latestState: GameState | null = null;
  const { getByText } = renderWithSeededState(
    <>
      <ReactionGameScreen />
      <StateCapture onState={(state) => {
        latestState = state;
      }}
      />
    </>,
    [{ type: 'selectPlayerCount', count: 3 }],
  );

  await waitFor(() => expect(getByText('아직!')).toBeTruthy());

  act(() => {
    jest.advanceTimersByTime(1000);
  });

  await waitFor(() => expect(getByText('지금!')).toBeTruthy());
  fireEvent.press(getByText('1번'));
  fireEvent.press(getByText('3번'));

  act(() => {
    jest.advanceTimersByTime(3000);
  });

  expect(router.replace).toHaveBeenCalledWith('/result');
  await waitFor(() => expectFinishedRoundState(latestState, 2));
});
