import * as Haptics from 'expo-haptics';

export function shouldTriggerHaptic(enabled: boolean): boolean {
  return enabled;
}

export async function triggerImpact(enabled: boolean): Promise<void> {
  if (!shouldTriggerHaptic(enabled)) return;

  try {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  } catch {
    // Haptics are best-effort and should not affect app flow.
  }
}

export async function triggerWarning(enabled: boolean): Promise<void> {
  if (!shouldTriggerHaptic(enabled)) return;

  try {
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
  } catch {
    // Haptics are best-effort and should not affect app flow.
  }
}
