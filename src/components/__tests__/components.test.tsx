import { expect, test } from '@jest/globals';
import { render } from '@testing-library/react-native';
import { HugeTurnDisplay } from '../HugeTurnDisplay';
import { PenaltyScoreboard } from '../PenaltyScoreboard';

test('HugeTurnDisplay renders a large numbered participant label', () => {
  const { getByText } = render(<HugeTurnDisplay label="현재 차례" playerNumber={3} />);

  expect(getByText('현재 차례')).toBeTruthy();
  expect(getByText('3번')).toBeTruthy();
});

test('PenaltyScoreboard renders all penalty counts', () => {
  const { getByText } = render(<PenaltyScoreboard counts={{ 1: 1, 2: 0, 3: 2 }} />);

  expect(getByText('1번: 1회')).toBeTruthy();
  expect(getByText('2번: 0회')).toBeTruthy();
  expect(getByText('3번: 2회')).toBeTruthy();
});
