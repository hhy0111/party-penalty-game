import { afterEach, describe, expect, jest, test } from '@jest/globals';
import * as Haptics from 'expo-haptics';
import { shouldTriggerHaptic, triggerImpact, triggerWarning } from '../hapticsService';

jest.mock('expo-haptics', () => ({
  ImpactFeedbackStyle: {
    Medium: 'Medium',
  },
  NotificationFeedbackType: {
    Warning: 'Warning',
  },
  impactAsync: jest.fn(),
  notificationAsync: jest.fn(),
}));

const impactAsyncMock = Haptics.impactAsync as jest.MockedFunction<typeof Haptics.impactAsync>;
const notificationAsyncMock = Haptics.notificationAsync as jest.MockedFunction<
  typeof Haptics.notificationAsync
>;

afterEach(() => {
  jest.resetAllMocks();
});

describe('shouldTriggerHaptic', () => {
  test('returns true when haptics are enabled', () => {
    expect(shouldTriggerHaptic(true)).toBe(true);
  });

  test('returns false when haptics are disabled', () => {
    expect(shouldTriggerHaptic(false)).toBe(false);
  });
});

describe('triggerImpact', () => {
  test('does not call Expo when haptics are disabled', async () => {
    await triggerImpact(false);

    expect(impactAsyncMock).not.toHaveBeenCalled();
  });

  test('calls Expo with medium impact when haptics are enabled', async () => {
    await triggerImpact(true);

    expect(impactAsyncMock).toHaveBeenCalledWith(Haptics.ImpactFeedbackStyle.Medium);
  });

  test('swallows Expo rejections', async () => {
    impactAsyncMock.mockRejectedValueOnce(new Error('haptics unavailable'));

    await expect(triggerImpact(true)).resolves.toBeUndefined();
  });
});

describe('triggerWarning', () => {
  test('does not call Expo when haptics are disabled', async () => {
    await triggerWarning(false);

    expect(notificationAsyncMock).not.toHaveBeenCalled();
  });

  test('calls Expo with warning notification when haptics are enabled', async () => {
    await triggerWarning(true);

    expect(notificationAsyncMock).toHaveBeenCalledWith(Haptics.NotificationFeedbackType.Warning);
  });

  test('swallows Expo rejections', async () => {
    notificationAsyncMock.mockRejectedValueOnce(new Error('haptics unavailable'));

    await expect(triggerWarning(true)).resolves.toBeUndefined();
  });
});
