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

test('ActionStage applies contentStyle to the content container and allows full-height content layout', () => {
  const { getByTestId } = render(
    <ActionStage testID="action-stage-style" variant="barrel" contentStyle={{ marginTop: 32 }}>
      <Text>center object</Text>
    </ActionStage>,
  );

  const contentStyle = StyleSheet.flatten(getByTestId('action-stage-style-content').props.style);
  expect(contentStyle).toMatchObject({ marginTop: 32, flex: 1 });
});

test('ActionStage does not render a feedback badge when feedback is idle', () => {
  const { queryByTestId } = render(
    <ActionStage testID="action-stage-idle" variant="barrel" feedback="idle">
      <Text>center object</Text>
    </ActionStage>,
  );

  expect(queryByTestId('action-stage-idle-feedback')).toBeNull();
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
      <ActionHint currentPlayer={3}>Choose one home.</ActionHint>
    </>,
  );

  expect(getByText('안전!')).toBeTruthy();
  expect(getByText('3번, Choose one home.')).toBeTruthy();
});

test('ActionHint accepts text-safe children', () => {
  const { getByText } = render(<ActionHint currentPlayer={2}>{5}</ActionHint>);

  expect(getByText('2번, 5')).toBeTruthy();
});
