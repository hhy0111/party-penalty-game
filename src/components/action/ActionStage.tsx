import { PropsWithChildren } from 'react';
import { Pressable, StyleSheet, Text, View, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';
import { GameStage, type GameStageVariant } from '@/components/GameStage';
import { colors, radius, spacing } from '@/theme/theme';

export type ActionFeedback = 'idle' | 'safe' | 'danger' | 'active';

type ActionStageProps = PropsWithChildren<{
  testID?: string;
  variant: GameStageVariant;
  feedback?: ActionFeedback;
  contentStyle?: StyleProp<ViewStyle>;
  style?: StyleProp<ViewStyle>;
}>;

type ActionHitZoneProps = PropsWithChildren<{
  testID?: string;
  accessibilityLabel: string;
  onPress?: PressableProps['onPress'];
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}>;

type ActionFeedbackBadgeProps = {
  testID?: string;
  tone: ActionFeedback;
  label: string;
};

type ActionHintProps = {
  currentPlayer: number;
  children: string | number;
};

export function ActionStage({ testID, variant, feedback = 'idle', contentStyle, style, children }: ActionStageProps) {
  const active = feedback === 'active' || feedback === 'safe';
  const contentTestID = testID ? `${testID}-content` : undefined;
  const feedbackTestID = testID ? `${testID}-feedback` : undefined;
  const showFeedback = feedback !== 'idle';

  return (
    <View testID={testID} style={styles.stageContainer}>
      <GameStage
        variant={variant}
        active={active}
        showArt={false}
        showSpriteEffect={false}
        style={[styles.stage, style]}
        contentStyle={styles.gameContent}
      >
        {showFeedback ? (
          <View style={styles.feedbackArea}>
            <ActionFeedbackBadge testID={feedbackTestID} tone={feedback} label={feedbackLabel(feedback)} />
          </View>
        ) : null}
        <View testID={contentTestID} style={[styles.content, contentStyle]}>
          {children}
        </View>
      </GameStage>
    </View>
  );
}

export function ActionHitZone({ testID, accessibilityLabel, onPress, disabled = false, style, children }: ActionHitZoneProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      testID={testID}
      style={({ pressed }) => [
        styles.hitZone,
        disabled ? styles.hitZoneDisabled : null,
        pressed && !disabled ? styles.hitZonePressed : null,
        style,
      ]}
    >
      {children}
    </Pressable>
  );
}

export function ActionFeedbackBadge({ testID, tone, label }: ActionFeedbackBadgeProps) {
  return (
    <View testID={testID} style={[styles.badge, toneStyles[tone]]}>
      <Text style={styles.badgeText}>{label}</Text>
    </View>
  );
}

export function ActionHint({ currentPlayer, children }: ActionHintProps) {
  return (
    <View style={styles.hintWrap}>
      <Text style={styles.hintText}>
        {currentPlayer}번, {children}
      </Text>
    </View>
  );
}

function feedbackLabel(feedback: ActionFeedback) {
  switch (feedback) {
    case 'safe':
      return '안전!';
    case 'danger':
      return '위험!';
    case 'active':
      return '선택!';
    default:
      return '';
  }
}

const toneStyles: Record<ActionFeedback, ViewStyle> = {
  idle: {
    borderColor: colors.border,
    backgroundColor: colors.surfaceStrong,
  },
  safe: {
    borderColor: colors.mint,
    backgroundColor: 'rgba(32,208,182,0.22)',
  },
  danger: {
    borderColor: colors.danger,
    backgroundColor: 'rgba(255,54,95,0.22)',
  },
  active: {
    borderColor: colors.yellow,
    backgroundColor: 'rgba(255,220,94,0.26)',
  },
};

const styles = StyleSheet.create({
  stageContainer: {
    width: '100%',
    flex: 1,
  },
  stage: {
    minHeight: 250,
    padding: spacing.md,
    justifyContent: 'space-between',
    borderRadius: radius.lg,
    flex: 1,
  },
  gameContent: {
    flex: 1,
    justifyContent: 'space-between',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    zIndex: 2,
  },
  feedbackArea: {
    alignSelf: 'flex-start',
    marginBottom: spacing.md,
    zIndex: 3,
  },
  hitZone: {
    minHeight: 72,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    padding: spacing.md,
  },
  hitZonePressed: {
    opacity: 0.84,
  },
  hitZoneDisabled: {
    opacity: 0.45,
  },
  badge: {
    borderWidth: 1,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  badgeText: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '800',
    letterSpacing: 0,
  },
  hintWrap: {
    marginTop: spacing.md,
    borderRadius: radius.md,
    padding: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  hintText: {
    color: colors.mutedText,
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: 0,
  },
});
