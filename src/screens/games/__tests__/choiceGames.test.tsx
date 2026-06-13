import { afterEach, beforeEach, expect, jest, test } from '@jest/globals';
import { type PropsWithChildren, type ReactElement, useEffect, useState } from 'react';
import { fireEvent, waitFor } from '@testing-library/react-native';
import { router } from 'expo-router';
import { type ReactTestInstance } from 'react-test-renderer';
import { type GameAction, type GameState, useGameStore } from '@/store/gameStore';
import { renderWithProviders } from '@/test/render';
import { BalanceGameScreen } from '../BalanceGameScreen';
import { FingerFoldGameScreen } from '../FingerFoldGameScreen';
import { KingGameScreen } from '../KingGameScreen';
import { MissionCardGameScreen } from '../MissionCardGameScreen';
import { TruthOrPenaltyGameScreen } from '../TruthOrPenaltyGameScreen';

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

function mockRandomValues(...values: number[]) {
  const random = jest.spyOn(Math, 'random');
  values.forEach((value) => random.mockReturnValueOnce(value));
  random.mockReturnValue(0);
  return random;
}

function getNodeText(node: unknown): string {
  if (typeof node === 'string' || typeof node === 'number') {
    return String(node);
  }
  if (!node || typeof node !== 'object') {
    return '';
  }
  const instanceChildren = (node as { children?: unknown[] }).children;
  if (Array.isArray(instanceChildren)) {
    return instanceChildren.map(getNodeText).join('');
  }
  const children = (node as { props?: { children?: unknown } }).props?.children;
  if (Array.isArray(children)) {
    return children.map(getNodeText).join('');
  }
  return getNodeText(children);
}

function pressLastButton(getAllByRole: (role: 'button') => ReactTestInstance[]) {
  const buttons = getAllByRole('button');
  fireEvent.press(buttons[buttons.length - 1]);
}

beforeEach(() => {
  jest.clearAllMocks();
  jest.spyOn(Math, 'random').mockReturnValue(0);
});

afterEach(() => {
  jest.restoreAllMocks();
});

test('mission card renders draw controls', async () => {
  const { getByText } = renderWithSeededState(<MissionCardGameScreen />);

  await waitFor(() => expect(getByText('랜덤 미션 카드')).toBeTruthy());
  expect(getByText('카드 뽑기')).toBeTruthy();
});

test('king game renders draw controls', async () => {
  const { getByText } = renderWithSeededState(<KingGameScreen />);

  await waitFor(() => expect(getByText('왕 뽑기')).toBeTruthy());
  expect(getByText('왕 뽑기 시작')).toBeTruthy();
});

test('balance game renders choice controls', async () => {
  const { getByText } = renderWithSeededState(<BalanceGameScreen />);

  await waitFor(() => expect(getByText('밸런스 소수결')).toBeTruthy());
  expect(getByText('A 선택')).toBeTruthy();
  expect(getByText('B 선택')).toBeTruthy();
});

test('truth or penalty renders core choices', async () => {
  const { getByText } = renderWithSeededState(<TruthOrPenaltyGameScreen />);

  await waitFor(() => expect(getByText('진실')).toBeTruthy());
  expect(getByText('벌칙')).toBeTruthy();
});

test('finger fold renders finger status', async () => {
  const { getByText } = renderWithSeededState(<FingerFoldGameScreen />);

  await waitFor(() => expect(getByText('손가락 접기')).toBeTruthy());
  expect(getByText('남은 손가락')).toBeTruthy();
});

test('mission current card finishes with current participant', async () => {
  let latestState: GameState | null = null;
  const { getByText } = renderWithSeededState(
    <>
      <MissionCardGameScreen />
      <StateCapture onState={(state) => {
        latestState = state;
      }}
      />
    </>,
  );

  await waitFor(() => expect(getByText('카드 뽑기')).toBeTruthy());
  fireEvent.press(getByText('카드 뽑기'));

  expect(router.replace).toHaveBeenCalledWith('/result');
  await waitFor(() => expectFinishedRoundState(latestState, 1));
});

test('mission pick card waits for participant selection before finishing', async () => {
  mockRandomValues(0.43);
  let latestState: GameState | null = null;
  const { getAllByRole } = renderWithSeededState(
    <>
      <MissionCardGameScreen />
      <StateCapture onState={(state) => {
        latestState = state;
      }}
      />
    </>,
  );

  await waitFor(() => expect(getAllByRole('button')).toHaveLength(3));
  pressLastButton(getAllByRole);

  expect(router.replace).not.toHaveBeenCalled();
  await waitFor(() => expect(getAllByRole('button').length).toBeGreaterThanOrEqual(7));

  fireEvent.press(getAllByRole('button')[4]);

  expect(router.replace).toHaveBeenCalledWith('/result');
  await waitFor(() => expectFinishedRoundState(latestState, 3));
});

test('mission redraw card keeps the round open and allows drawing again', async () => {
  mockRandomValues(0.72, 0);
  let latestState: GameState | null = null;
  const { getAllByRole } = renderWithSeededState(
    <>
      <MissionCardGameScreen />
      <StateCapture onState={(state) => {
        latestState = state;
      }}
      />
    </>,
  );

  await waitFor(() => expect(getAllByRole('button')).toHaveLength(3));
  pressLastButton(getAllByRole);

  expect(router.replace).not.toHaveBeenCalled();
  expect((latestState as GameState | null)?.completedRoundCount).toBe(0);

  pressLastButton(getAllByRole);

  expect(router.replace).toHaveBeenCalledWith('/result');
  await waitFor(() => expectFinishedRoundState(latestState, 1));
});

test('mission exempt card penalizes another participant when available', async () => {
  mockRandomValues(0.58, 0);
  let latestState: GameState | null = null;
  const { getAllByRole } = renderWithSeededState(
    <>
      <MissionCardGameScreen />
      <StateCapture onState={(state) => {
        latestState = state;
      }}
      />
    </>,
  );

  await waitFor(() => expect(getAllByRole('button')).toHaveLength(3));
  pressLastButton(getAllByRole);

  expect(router.replace).toHaveBeenCalledWith('/result');
  await waitFor(() => expectFinishedRoundState(latestState, 2));
  expect((latestState as GameState | null)?.penaltyCounts[1]).toBe(0);
});

test('mission screen routes to player count when participants are missing', () => {
  const { getAllByRole } = renderWithSeededState(<MissionCardGameScreen />, []);

  fireEvent.press(getAllByRole('button')[0]);

  expect(router.push).toHaveBeenCalledWith('/player-count');
});

test('king commands stay hidden until a king is drawn, then render unique choices', async () => {
  mockRandomValues(0, 0.8);
  const { getAllByRole } = renderWithSeededState(<KingGameScreen />);

  await waitFor(() => expect(getAllByRole('button').length).toBeGreaterThan(0));
  expect(getAllByRole('button')).toHaveLength(2);

  pressLastButton(getAllByRole);

  await waitFor(() => expect(getAllByRole('button')).toHaveLength(5));
  const commandTexts = getAllByRole('button').slice(1, 4).map(getNodeText);
  expect(new Set(commandTexts)).toHaveProperty('size', 3);
});

test('king auto-resolution command finishes with deterministic target', async () => {
  mockRandomValues(0, 0.2);
  let latestState: GameState | null = null;
  const { getAllByRole } = renderWithSeededState(
    <>
      <KingGameScreen />
      <StateCapture onState={(state) => {
        latestState = state;
      }}
      />
    </>,
  );

  await waitFor(() => expect(getAllByRole('button').length).toBeGreaterThan(0));
  pressLastButton(getAllByRole);
  await waitFor(() => expect(getAllByRole('button')).toHaveLength(5));
  fireEvent.press(getAllByRole('button')[1]);

  expect(router.replace).toHaveBeenCalledWith('/result');
  await waitFor(() => expectFinishedRoundState(latestState, 4));
});

test('king manual command waits for participant selection before finishing', async () => {
  mockRandomValues(0, 0);
  let latestState: GameState | null = null;
  const { getAllByRole } = renderWithSeededState(
    <>
      <KingGameScreen />
      <StateCapture onState={(state) => {
        latestState = state;
      }}
      />
    </>,
  );

  await waitFor(() => expect(getAllByRole('button').length).toBeGreaterThan(0));
  pressLastButton(getAllByRole);
  await waitFor(() => expect(getAllByRole('button')).toHaveLength(5));
  fireEvent.press(getAllByRole('button')[1]);

  expect(router.replace).not.toHaveBeenCalled();
  await waitFor(() => expect(getAllByRole('button').length).toBeGreaterThanOrEqual(9));
  fireEvent.press(getAllByRole('button')[6]);

  expect(router.replace).toHaveBeenCalledWith('/result');
  await waitFor(() => expectFinishedRoundState(latestState, 3));
});

test('truth penalty choice immediately finishes current participant', async () => {
  let latestState: GameState | null = null;
  const { getAllByRole } = renderWithSeededState(
    <>
      <TruthOrPenaltyGameScreen />
      <StateCapture onState={(state) => {
        latestState = state;
      }}
      />
    </>,
  );

  await waitFor(() => expect(getAllByRole('button')).toHaveLength(6));
  fireEvent.press(getAllByRole('button')[5]);

  expect(router.replace).toHaveBeenCalledWith('/result');
  await waitFor(() => expectFinishedRoundState(latestState, 1));
});

test('truth refusal after showing a question finishes current participant', async () => {
  let latestState: GameState | null = null;
  const { getAllByRole } = renderWithSeededState(
    <>
      <TruthOrPenaltyGameScreen />
      <StateCapture onState={(state) => {
        latestState = state;
      }}
      />
    </>,
  );

  await waitFor(() => expect(getAllByRole('button')).toHaveLength(6));
  fireEvent.press(getAllByRole('button')[4]);
  await waitFor(() => expect(getAllByRole('button')).toHaveLength(7));
  fireEvent.press(getAllByRole('button')[6]);

  expect(router.replace).toHaveBeenCalledWith('/result');
  await waitFor(() => expectFinishedRoundState(latestState, 1));
});

test('balance minority choice finishes with deterministic target', async () => {
  let latestState: GameState | null = null;
  const { getByText } = renderWithSeededState(
    <>
      <BalanceGameScreen />
      <StateCapture onState={(state) => {
        latestState = state;
      }}
      />
    </>,
    [{ type: 'selectPlayerCount', count: 3 }],
  );

  await waitFor(() => expect(getByText('A 선택')).toBeTruthy());
  fireEvent.press(getByText('A 선택'));
  fireEvent.press(getByText('B 선택'));
  fireEvent.press(getByText('B 선택'));

  expect(router.replace).toHaveBeenCalledWith('/result');
  await waitFor(() => expectFinishedRoundState(latestState, 1));
});

test('finger fold finishes when a participant reaches zero fingers', async () => {
  let latestState: GameState | null = null;
  const { getAllByText } = renderWithSeededState(
    <>
      <FingerFoldGameScreen />
      <StateCapture onState={(state) => {
        latestState = state;
      }}
      />
    </>,
    [{ type: 'selectPlayerCount', count: 2 }],
  );

  await waitFor(() => expect(getAllByText('1번').length).toBeGreaterThan(0));
  const playerButtonLabel = () => getAllByText('1번')[getAllByText('1번').length - 1];
  fireEvent.press(playerButtonLabel());
  fireEvent.press(playerButtonLabel());
  fireEvent.press(playerButtonLabel());
  fireEvent.press(playerButtonLabel());
  fireEvent.press(playerButtonLabel());

  expect(router.replace).toHaveBeenCalledWith('/result');
  await waitFor(() => expectFinishedRoundState(latestState, 1));
});
