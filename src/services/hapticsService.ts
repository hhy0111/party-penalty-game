import * as Haptics from 'expo-haptics';

export function shouldTriggerHaptic(enabled: boolean): boolean {
  return enabled;
}

export async function triggerImpact(enabled: boolean) {
  if (!shouldTriggerHaptic(enabled)) return;
  await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
}

export async function triggerWarning(enabled: boolean) {
  if (!shouldTriggerHaptic(enabled)) return;
  await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
}
