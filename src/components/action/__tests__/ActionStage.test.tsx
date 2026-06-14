import { expect, jest, test } from '@jest/globals';
import { fireEvent, render } from '@testing-library/react-native';
import { Text } from 'react-native';
import { ActionFeedbackBadge, ActionHitZone, ActionHint, ActionStage } from '../ActionStage';

test('ActionStage renders a named object stage', () => {
  const { getByTestId, getByText } = render(
    <ActionStage testID="action-stage-test" variant="barrel" feedback="idle">
      <Text>중앙 오브젝트</Text>
    </ActionStage>,
  );

  expect(getByTestId('action-stage-test')).toBeTruthy();
  expect(getByText('중앙 오브젝트')).toBeTruthy();
});

test('ActionHitZone calls onPress when enabled', () => {
  const onPress = jest.fn();
  const { getByTestId } = render(
    <ActionHitZone testID="barrel-slot-1" accessibilityLabel="1번 홈" onPress={onPress}>
      <Text>홈</Text>
    </ActionHitZone>,
  );

  fireEvent.press(getByTestId('barrel-slot-1'));

  expect(onPress).toHaveBeenCalledTimes(1);
});

test('ActionHitZone ignores presses while disabled', () => {
  const onPress = jest.fn();
  const { getByTestId } = render(
    <ActionHitZone testID="barrel-slot-1" accessibilityLabel="1번 홈" disabled onPress={onPress}>
      <Text>홈</Text>
    </ActionHitZone>,
  );

  fireEvent.press(getByTestId('barrel-slot-1'));

  expect(onPress).not.toHaveBeenCalled();
});

test('ActionFeedbackBadge and ActionHint render short Korean feedback', () => {
  const { getByText } = render(
    <>
      <ActionFeedbackBadge tone="safe" label="안전!" />
      <ActionHint currentPlayer={3}>홈을 하나 골라주세요</ActionHint>
    </>,
  );

  expect(getByText('안전!')).toBeTruthy();
  expect(getByText('3번, 홈을 하나 골라주세요')).toBeTruthy();
});
