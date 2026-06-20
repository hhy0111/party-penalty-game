import { expect, jest, test } from '@jest/globals';
import { fireEvent, render } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';
import { colors } from '@/theme/theme';
import { GameHeader } from '../GameHeader';
import { GameMenu } from '../GameMenu';
import { HugeTurnDisplay } from '../HugeTurnDisplay';
import { PenaltyScoreboard } from '../PenaltyScoreboard';
import { PrimaryActionButton } from '../PrimaryActionButton';
import { Screen } from '../Screen';
import { TurnGateOverlay } from '../TurnGateOverlay';

function createGameMenuProps() {
  return {
    visible: true,
    onClose: jest.fn(),
    onReselectPlayers: jest.fn(),
    onReselectGame: jest.fn(),
    onShowIntro: jest.fn(),
    onRestartGame: jest.fn(),
    onGoMain: jest.fn(),
  };
}

test('HugeTurnDisplay renders a large numbered participant label', () => {
  const { getByText } = render(<HugeTurnDisplay label="현재 차례" playerNumber={3} />);

  expect(getByText('현재 차례')).toBeTruthy();
  expect(getByText('3번')).toBeTruthy();
});

test('Screen renders the selected generated background image', () => {
  const { getByTestId, getByText } = render(
    <Screen backgroundVariant="intro">
      <HugeTurnDisplay label="현재 차례" playerNumber={1} />
    </Screen>,
  );

  expect(getByTestId('screen-background-intro')).toBeTruthy();
  expect(getByText('현재 차례')).toBeTruthy();
});

test('Screen constrains the app frame to phone width in wide previews', () => {
  const { getByTestId } = render(
    <Screen>
      <HugeTurnDisplay label="현재 차례" playerNumber={1} />
    </Screen>,
  );

  const contentStyle = StyleSheet.flatten(getByTestId('screen-content').props.style);

  expect(contentStyle.maxWidth).toBe(390);
});

test('PenaltyScoreboard renders all penalty counts', () => {
  const { getByText } = render(<PenaltyScoreboard counts={{ 1: 1, 2: 0, 3: 2 }} />);

  expect(getByText('1번: 1회')).toBeTruthy();
  expect(getByText('2번: 0회')).toBeTruthy();
  expect(getByText('3번: 2회')).toBeTruthy();
});

test('PrimaryActionButton uses variant-specific text contrast', () => {
  const { getByText } = render(
    <>
      <PrimaryActionButton title="민트" subtitle="민트 설명" variant="mint" />
      <PrimaryActionButton title="노랑" subtitle="노랑 설명" variant="yellow" />
      <PrimaryActionButton title="코랄" subtitle="코랄 설명" variant="coral" />
    </>,
  );

  expect(StyleSheet.flatten(getByText('민트').props.style).color).toBe(colors.background);
  expect(StyleSheet.flatten(getByText('민트 설명').props.style).color).toBe(colors.background);
  expect(StyleSheet.flatten(getByText('노랑').props.style).color).toBe(colors.background);
  expect(StyleSheet.flatten(getByText('노랑 설명').props.style).color).toBe(colors.background);
  expect(StyleSheet.flatten(getByText('코랄').props.style).color).toBe(colors.text);
  expect(StyleSheet.flatten(getByText('코랄 설명').props.style).color).toBe(colors.background);
});

test('PrimaryActionButton disabled state does not fire onPress', () => {
  const onPress = jest.fn();
  const { getByText } = render(<PrimaryActionButton title="시작" disabled onPress={onPress} />);

  fireEvent.press(getByText('시작'));

  expect(onPress).not.toHaveBeenCalled();
});

test('GameHeader menu button fires callback', () => {
  const onMenuPress = jest.fn();
  const { getByText } = render(
    <GameHeader gameName="왕게임" currentPlayerNumber={1} nextPlayerNumber={2} onMenuPress={onMenuPress} />,
  );

  fireEvent.press(getByText('메뉴'));

  expect(onMenuPress).toHaveBeenCalledTimes(1);
});

test('TurnGateOverlay presents the next player and dismisses on press', () => {
  const onDismiss = jest.fn();
  const { getByTestId, getByText, queryByText } = render(
    <TurnGateOverlay playerNumber={3} nextPlayerNumber={4} enabled onDismiss={onDismiss} />,
  );

  expect(getByText('이번 차례')).toBeTruthy();
  expect(getByText('3번')).toBeTruthy();
  expect(getByText('다음 4번')).toBeTruthy();

  fireEvent.press(getByTestId('turn-gate-overlay'));

  expect(onDismiss).toHaveBeenCalledTimes(1);
  expect(queryByText('3번')).toBeNull();
});

test('GameMenu clears stale confirmation state when parent hides it', () => {
  const props = createGameMenuProps();
  const { getByText, queryByText, rerender } = render(<GameMenu {...props} />);

  fireEvent.press(getByText('참가자 수 다시 선택'));
  expect(getByText('참가자 수를 다시 선택할까요?')).toBeTruthy();

  rerender(<GameMenu {...props} visible={false} />);
  rerender(<GameMenu {...props} visible />);

  expect(getByText('게임 메뉴')).toBeTruthy();
  expect(queryByText('참가자 수를 다시 선택할까요?')).toBeNull();
});

test('GameMenu participant confirmation triggers close and callback', () => {
  const props = createGameMenuProps();
  const { getByText } = render(<GameMenu {...props} />);

  fireEvent.press(getByText('참가자 수 다시 선택'));
  fireEvent.press(getByText('다시 선택'));

  expect(props.onClose).toHaveBeenCalledTimes(1);
  expect(props.onReselectPlayers).toHaveBeenCalledTimes(1);
});

test('GameMenu game confirmation triggers close and callback', () => {
  const props = createGameMenuProps();
  const { getByText } = render(<GameMenu {...props} />);

  fireEvent.press(getByText('게임 다시 선택'));
  fireEvent.press(getByText('게임 선택'));

  expect(props.onClose).toHaveBeenCalledTimes(1);
  expect(props.onReselectGame).toHaveBeenCalledTimes(1);
});
