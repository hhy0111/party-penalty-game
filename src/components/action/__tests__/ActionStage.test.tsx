import { expect, jest, test } from '@jest/globals';
import { fireEvent, render } from '@testing-library/react-native';
import { StyleSheet, Text } from 'react-native';
import { ActionFeedbackBadge, ActionHitZone, ActionHint, ActionStage } from '../ActionStage';

test('ActionStage renders a named object stage', () => {
  const { getByTestId, getByText } = render(
    <ActionStage testID="action-stage-test" variant="barrel" feedback="idle">
      <Text>center object</Text>
    </ActionStage>,
  );

  expect(getByTestId('action-stage-test')).toBeTruthy();
  expect(getByText('center object')).toBeTruthy();
});

test('ActionStage defaults feedback to idle when not provided', () => {
  const { getByTestId, getByText } = render(
    <ActionStage testID="action-stage-default" variant="barrel">
      <Text>center object</Text>
    </ActionStage>,
  );

  expect(getByTestId('action-stage-default')).toBeTruthy();
  expect(getByText('center object')).toBeTruthy();
});

test('ActionStage applies contentStyle to the content container', () => {
  const { getByTestId } = render(
    <ActionStage testID="action-stage-style" variant="barrel" contentStyle={{ marginTop: 32 }}>
      <Text>center object</Text>
    </ActionStage>,
  );

  expect(StyleSheet.flatten(getByTestId('action-stage-style-content').props.style)).toMatchObject({ marginTop: 32 });
});

test('ActionHitZone calls onPress when enabled', () => {
  const onPress = jest.fn();
  const { getByTestId } = render(
    <ActionHitZone testID="barrel-slot-1" accessibilityLabel="home 1" onPress={onPress}>
      <Text>slot</Text>
    </ActionHitZone>,
  );

  fireEvent.press(getByTestId('barrel-slot-1'));

  expect(onPress).toHaveBeenCalledTimes(1);
});

test('ActionHitZone ignores presses while disabled', () => {
  const onPress = jest.fn();
  const { getByTestId } = render(
    <ActionHitZone testID="barrel-slot-1" accessibilityLabel="home 1" disabled onPress={onPress}>
      <Text>slot</Text>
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
