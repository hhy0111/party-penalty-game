import { expect, jest, test } from '@jest/globals';
import { fireEvent } from '@testing-library/react-native';
import { router } from 'expo-router';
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
}));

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

test('game mode screen shows random and manual choices', () => {
  const { getByText } = renderWithProviders(<GameModeSelectScreen />);
  expect(getByText('랜덤 게임 선택')).toBeTruthy();
  expect(getByText('게임 직접 선택')).toBeTruthy();
});

test('result screen emphasizes penalty target', () => {
  const { getByText } = renderWithProviders(<ResultScreen forcedPenaltyPlayer={3} />);
  expect(getByText('벌칙 대상')).toBeTruthy();
  expect(getByText('3번')).toBeTruthy();
});

test('ad break screen uses friendly opt-in copy', () => {
  const { getByText } = renderWithProviders(<AdBreakScreen />);
  expect(getByText('10판 달렸습니다!')).toBeTruthy();
  expect(getByText('좋아, 보고 계속하기')).toBeTruthy();
});

test('game list renders games from shared game data', () => {
  const { getAllByRole } = renderWithProviders(<GameListScreen />);

  expect(getAllByRole('button')).toHaveLength(10);
});

test('game intro fallback can return to game mode', () => {
  const { getByText } = renderWithProviders(<GameIntroScreen />);

  fireEvent.press(getByText('게임 선택으로 돌아가기'));

  expect(router.replace).toHaveBeenCalledWith('/game-mode');
});

test('settings screen shows preference controls and guide copy', () => {
  const { getByText } = renderWithProviders(<SettingsScreen />);

  expect(getByText('효과음')).toBeTruthy();
  expect(getByText('진동')).toBeTruthy();
  expect(getByText('광고 제거 구매 영역')).toBeTruthy();
  expect(getByText('이용 안내')).toBeTruthy();
  expect(getByText('참가자 이름 없이 번호로만 진행합니다.')).toBeTruthy();
});
