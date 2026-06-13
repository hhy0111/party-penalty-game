import { expect, test } from '@jest/globals';
import { shouldTriggerHaptic } from '../hapticsService';

test('haptics only trigger when enabled', () => {
  expect(shouldTriggerHaptic(true)).toBe(true);
  expect(shouldTriggerHaptic(false)).toBe(false);
});
