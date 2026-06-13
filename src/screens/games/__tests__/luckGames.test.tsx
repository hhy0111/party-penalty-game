import { afterEach, beforeEach, expect, jest, test } from '@jest/globals';
import { type PropsWithChildren, type ReactElement, useEffect, useState } from 'react';
import { fireEvent, waitFor } from '@testing-library/react-native';
import { router } from 'expo-router';
import { type GameAction, useGameStore } from '@/store/gameStore';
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

beforeEach(() => {
  jest.clearAllMocks();
  jest.spyOn(Math, 'random').mockReturnValue(0);
});

afterEach(() => {
  jest.restoreAllMocks();
});

test('roulette renders turn and spin labels', async () => {
  const { getByText } = renderWithSeededState(<RouletteGameScreen />);

  await waitFor(() => expect(getByText('운명의 룰렛')).toBeTruthy());
  expect(getByText('현재 차례')).toBeTruthy();
  expect(getByText('돌리기')).toBeTruthy();
});

test('crocodile renders current turn labels', async () => {
  const { getByText } = renderWithSeededState(<CrocodileGameScreen />);

  await waitFor(() => expect(getByText('악어 덥석')).toBeTruthy());
  expect(getByText('현재 차례')).toBeTruthy();
});

test('barrel monster renders current turn labels', async () => {
  const { getByText } = renderWithSeededState(<BarrelMonsterGameScreen />);

  await waitFor(() => expect(getByText('술통 몬스터')).toBeTruthy());
  expect(getByText('현재 차례')).toBeTruthy();
});

test('bomb pass renders holder and pass labels', async () => {
  const { getByText } = renderWithSeededState(<BombPassGameScreen />);

  await waitFor(() => expect(getByText('폭탄 돌리기')).toBeTruthy());
  expect(getByText('현재 보유자')).toBeTruthy();
  expect(getByText('넘기기')).toBeTruthy();
});

test('roulette finishes with a random penalty target', async () => {
  const { getByText } = renderWithSeededState(<RouletteGameScreen />);

  await waitFor(() => expect(getByText('돌리기')).toBeTruthy());
  fireEvent.press(getByText('돌리기'));

  expect(router.replace).toHaveBeenCalledWith('/result');
});

test('crocodile danger tooth finishes the round', async () => {
  const { getByText } = renderWithSeededState(<CrocodileGameScreen />);

  await waitFor(() => expect(getByText('이빨 1')).toBeTruthy());
  fireEvent.press(getByText('이빨 1'));

  expect(router.replace).toHaveBeenCalledWith('/result');
});
