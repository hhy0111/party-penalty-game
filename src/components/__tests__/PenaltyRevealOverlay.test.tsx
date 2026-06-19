import { expect, test } from '@jest/globals';
import { render } from '@testing-library/react-native';
import { PenaltyRevealOverlay } from '../PenaltyRevealOverlay';

test('PenaltyRevealOverlay highlights the caught participant before the result screen', () => {
  const { getByTestId, getByText } = render(<PenaltyRevealOverlay playerNumber={3} />);

  expect(getByTestId('penalty-reveal-overlay')).toBeTruthy();
  expect(getByTestId('penalty-reveal-burst')).toBeTruthy();
  expect(getByText('걸렸어요!')).toBeTruthy();
  expect(getByText('벌칙 대상')).toBeTruthy();
  expect(getByText('3번')).toBeTruthy();
});

test('PenaltyRevealOverlay stays hidden until a penalty player is set', () => {
  const { queryByTestId } = render(<PenaltyRevealOverlay playerNumber={null} />);

  expect(queryByTestId('penalty-reveal-overlay')).toBeNull();
});
