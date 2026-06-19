import { useRef, useState } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { GameHeader } from '@/components/GameHeader';
import { GameMenu } from '@/components/GameMenu';
import { HugeTurnDisplay } from '@/components/HugeTurnDisplay';
import { ActionHint, ActionHitZone, ActionStage, type ActionFeedback } from '@/components/action/ActionStage';
import { PenaltyRevealOverlay } from '@/components/PenaltyRevealOverlay';
import { PrimaryActionButton } from '@/components/PrimaryActionButton';
import { Screen } from '@/components/Screen';
import { TurnGateOverlay } from '@/components/TurnGateOverlay';
import { releaseEffectSources } from '@/assets/releaseAssets';
import { usePenaltyReveal } from '@/hooks/usePenaltyReveal';
import { triggerWarning } from '@/services/hapticsService';
import { useGameStore } from '@/store/gameStore';
import { colors, radius, spacing } from '@/theme/theme';

const SLOT_COUNT = 10;
const SLOT_POSITIONS: readonly {
  readonly left: `${number}%`;
  readonly top: `${number}%`;
  readonly rotate: string;
}[] = [
  { left: '22%', top: '20%', rotate: '-10deg' },
  { left: '42%', top: '17%', rotate: '-4deg' },
  { left: '62%', top: '20%', rotate: '8deg' },
  { left: '13%', top: '42%', rotate: '-18deg' },
  { left: '33%', top: '40%', rotate: '-8deg' },
  { left: '53%', top: '40%', rotate: '7deg' },
  { left: '73%', top: '43%', rotate: '16deg' },
  { left: '24%', top: '65%', rotate: '-12deg' },
  { left: '45%', top: '69%', rotate: '0deg' },
  { left: '66%', top: '65%', rotate: '12deg' },
] as const;

function createDangerSlot() {
  return Math.floor(Math.random() * SLOT_COUNT);
}

export function BarrelMonsterGameScreen() {
  const { state, dispatch } = useGameStore();
  const [menuVisible, setMenuVisible] = useState(false);
  const [dangerSlot, setDangerSlot] = useState(createDangerSlot);
  const [usedSlots, setUsedSlots] = useState<number[]>([]);
  const [feedback, setFeedback] = useState<ActionFeedback>('idle');
  const [dangerRevealed, setDangerRevealed] = useState(false);
  const isProcessingPressRef = useRef(false);
  const { cancelPenaltyReveal, finishWithPenaltyReveal, isPenaltyRevealing, penaltyRevealPlayer } = usePenaltyReveal({
    dispatch,
    preRevealDelayMs: 450,
  });
  const players = state.players;
  const currentPlayer = players[state.currentPlayerIndex] ?? players[0] ?? 1;
  const nextPlayer = players[(state.currentPlayerIndex + 1) % players.length];

  const restartGame = () => {
    setDangerSlot(createDangerSlot());
    setUsedSlots([]);
    setFeedback('idle');
    setDangerRevealed(false);
    isProcessingPressRef.current = false;
    cancelPenaltyReveal();
  };

  const pressSlot = (slotIndex: number) => {
    if (isPenaltyRevealing) {
      return;
    }
    if (isProcessingPressRef.current) {
      return;
    }
    if (dangerRevealed) {
      return;
    }
    if (usedSlots.includes(slotIndex)) {
      return;
    }
    isProcessingPressRef.current = true;

    setUsedSlots((current) => [...current, slotIndex]);

    try {
      if (slotIndex === dangerSlot) {
        setFeedback('danger');
        setDangerRevealed(true);
        void triggerWarning(state.vibrationEnabled);
        finishWithPenaltyReveal(currentPlayer);
        return;
      }
      setFeedback('safe');
      dispatch({ type: 'advanceTurn' });
    } finally {
      queueMicrotask(() => {
        isProcessingPressRef.current = false;
      });
    }
  };

  if (players.length === 0) {
    return (
      <Screen>
        <View style={styles.emptyState}>
          <Text style={styles.title}>참가자를 먼저 선택해 주세요.</Text>
          <PrimaryActionButton title="참가자 선택하기" onPress={() => router.push('/player-count')} />
        </View>
      </Screen>
    );
  }

  return (
    <Screen backgroundVariant="gameplay">
      <View style={styles.container}>
        <GameHeader
          gameName="술통 몬스터"
          currentPlayerNumber={currentPlayer}
          nextPlayerNumber={nextPlayer}
          onMenuPress={() => setMenuVisible(true)}
        />

        <HugeTurnDisplay label="현재 차례" playerNumber={currentPlayer} accentColor={colors.coral} />

        <ActionStage testID="action-stage-barrel" variant="barrel" feedback={feedback} style={styles.visualStage}>
          <ActionHint currentPlayer={currentPlayer}>통의 홈을 하나 골라주세요</ActionHint>

          <View style={[styles.barrelScene, dangerRevealed ? styles.barrelSceneDanger : null]}>
            {!dangerRevealed ? (
              <View style={styles.readyKnife} pointerEvents="none">
                <View style={styles.readyKnifeBlade} />
                <View style={styles.readyKnifeHandle} />
              </View>
            ) : null}
            {dangerRevealed ? <View style={styles.lidFly} /> : null}
            <View testID="barrel-body" style={[styles.barrelBody, dangerRevealed ? styles.barrelBodyDanger : null]}>
              <View style={styles.lid}>
                <View style={styles.lidHighlight} />
              </View>
              <View style={styles.topHoop} />
              <View style={styles.middleHoop} />
              <View style={styles.bottomHoop} />
              <View style={styles.slotGrid}>
              {Array.from({ length: SLOT_COUNT }).map((_, index) => {
                const used = usedSlots.includes(index);
                return (
                  <ActionHitZone
                    key={index}
                    testID={`barrel-slot-${index + 1}`}
                      accessibilityLabel={`barrel slot ${index + 1}`}
                      onPress={() => pressSlot(index)}
                      disabled={dangerRevealed}
                      style={[
                        styles.slot,
                        { left: SLOT_POSITIONS[index].left, top: SLOT_POSITIONS[index].top, transform: [{ rotate: SLOT_POSITIONS[index].rotate }] },
                        used ? styles.slotUsed : null,
                      ]}
                    >
                      <View style={styles.slotGlow} />
                      <View style={styles.slotCut} />
                      {used ? (
                        <View testID={`barrel-knife-${index + 1}`} style={styles.knife}>
                          <View style={styles.knifeBlade} />
                          <View style={styles.knifeHandle} />
                        </View>
                      ) : null}
                    </ActionHitZone>
                );
              })}
              </View>
            </View>
            {dangerRevealed ? (
              <View testID="barrel-monster-pop" style={styles.monsterPop}>
                <Image resizeMode="contain" source={releaseEffectSources.finalPop} style={styles.monsterEffect} />
                <View style={styles.monsterFace}>
                  <View style={styles.monsterEyeRow}>
                    <View style={styles.monsterEye} />
                    <View style={styles.monsterEye} />
                  </View>
                  <View style={styles.monsterMouth} />
                </View>
                <Text style={styles.popText}>팡!</Text>
              </View>
            ) : null}
          </View>

        </ActionStage>
      </View>

      <TurnGateOverlay playerNumber={currentPlayer} nextPlayerNumber={nextPlayer} accentColor={colors.coral} />

      <GameMenu
        visible={menuVisible}
        onClose={() => setMenuVisible(false)}
        onReselectPlayers={() => router.push('/player-count')}
        onReselectGame={() => router.push('/game-list')}
        onShowIntro={() => router.push('/game-intro')}
        onRestartGame={restartGame}
        onGoMain={() => router.push('/')}
      />
      <PenaltyRevealOverlay playerNumber={penaltyRevealPlayer} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    gap: spacing.lg,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    gap: spacing.lg,
  },
  title: {
    color: colors.text,
    fontSize: 24,
    fontWeight: '900',
    letterSpacing: 0,
    textAlign: 'center',
  },
  visualStage: {
    flex: 1,
    minHeight: 320,
  },
  barrelToy: {
    flex: 1,
    minHeight: 280,
  },
  barrelScene: {
    flex: 1,
    minHeight: 320,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(59,20,50,0.48)',
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: 'rgba(255,220,94,0.22)',
    padding: spacing.md,
    marginTop: spacing.md,
    position: 'relative',
    overflow: 'hidden',
  },
  barrelSceneDanger: {
    borderColor: colors.danger,
    backgroundColor: 'rgba(88,23,55,0.58)',
  },
  lidFly: {
    position: 'absolute',
    top: '8%',
    width: 112,
    height: 34,
    borderRadius: 999,
    borderWidth: 5,
    borderColor: '#8C4C1E',
    backgroundColor: '#F4B34B',
    transform: [{ rotate: '-20deg' }],
    zIndex: 8,
  },
  readyKnife: {
    position: 'absolute',
    right: '11%',
    top: '20%',
    width: 124,
    height: 86,
    alignItems: 'center',
    justifyContent: 'center',
    transform: [{ rotate: '-33deg' }],
    zIndex: 9,
    opacity: 0.92,
  },
  readyKnifeBlade: {
    position: 'absolute',
    left: 0,
    width: 82,
    height: 18,
    borderTopLeftRadius: 999,
    borderBottomLeftRadius: 999,
    backgroundColor: '#F4FCFF',
    borderWidth: 2,
    borderColor: 'rgba(16,19,31,0.34)',
  },
  readyKnifeHandle: {
    position: 'absolute',
    right: 6,
    width: 42,
    height: 30,
    borderRadius: 9,
    backgroundColor: colors.yellow,
    borderWidth: 3,
    borderColor: '#7F4219',
  },
  barrelBody: {
    width: 330,
    height: 285,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 88,
    borderWidth: 6,
    borderColor: '#8C4C1E',
    backgroundColor: '#D48330',
    overflow: 'hidden',
    position: 'relative',
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
  },
  barrelBodyDanger: {
    transform: [{ scale: 1.03 }],
    borderColor: colors.yellow,
  },
  lid: {
    position: 'absolute',
    top: -24,
    width: 230,
    height: 62,
    borderRadius: 999,
    borderWidth: 6,
    borderColor: '#7F4219',
    backgroundColor: '#F4B34B',
    zIndex: 4,
  },
  lidHighlight: {
    position: 'absolute',
    left: 36,
    right: 36,
    top: 14,
    height: 16,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.28)',
  },
  topHoop: {
    position: 'absolute',
    top: 52,
    width: '112%',
    height: 18,
    backgroundColor: '#5E2A24',
    opacity: 0.88,
  },
  middleHoop: {
    position: 'absolute',
    top: 132,
    width: '112%',
    height: 20,
    backgroundColor: '#5E2A24',
    opacity: 0.82,
  },
  bottomHoop: {
    position: 'absolute',
    bottom: 44,
    width: '112%',
    height: 18,
    backgroundColor: '#5E2A24',
    opacity: 0.88,
  },
  slotGrid: {
    position: 'absolute',
    left: 0,
    top: 0,
    width: '100%',
    height: '100%',
    zIndex: 5,
  },
  slot: {
    position: 'absolute',
    width: 74,
    height: 70,
    minHeight: 70,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 0,
    backgroundColor: 'transparent',
    padding: 0,
  },
  slotUsed: {
    opacity: 1,
  },
  slotGlow: {
    position: 'absolute',
    width: 66,
    height: 28,
    borderRadius: 999,
    backgroundColor: 'rgba(255,220,94,0.18)',
    borderWidth: 2,
    borderColor: 'rgba(255,220,94,0.34)',
  },
  slotCut: {
    position: 'absolute',
    width: 54,
    height: 18,
    borderRadius: 999,
    borderWidth: 3,
    borderColor: 'rgba(255,245,204,0.96)',
    backgroundColor: '#190A0D',
  },
  knife: {
    width: 84,
    height: 74,
    alignItems: 'center',
    justifyContent: 'center',
    transform: [{ rotate: '-36deg' }],
    zIndex: 4,
  },
  knifeBlade: {
    position: 'absolute',
    left: 5,
    width: 56,
    height: 14,
    borderTopLeftRadius: 999,
    borderBottomLeftRadius: 999,
    backgroundColor: '#EAF7FF',
    borderWidth: 1,
    borderColor: 'rgba(16,19,31,0.28)',
  },
  knifeHandle: {
    position: 'absolute',
    right: 3,
    width: 28,
    height: 24,
    borderRadius: 7,
    backgroundColor: colors.yellow,
    borderWidth: 2,
    borderColor: '#7F4219',
  },
  monsterPop: {
    position: 'absolute',
    top: '5%',
    width: 250,
    height: 250,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
  monsterEffect: {
    position: 'absolute',
    width: '100%',
    height: '100%',
  },
  monsterFace: {
    width: 118,
    height: 112,
    borderRadius: 36,
    backgroundColor: '#8B5CF6',
    borderWidth: 5,
    borderColor: colors.text,
    alignItems: 'center',
    justifyContent: 'center',
    transform: [{ rotate: '8deg' }],
  },
  monsterEyeRow: {
    flexDirection: 'row',
    gap: spacing.lg,
    marginBottom: spacing.md,
  },
  monsterEye: {
    width: 20,
    height: 28,
    borderRadius: 999,
    backgroundColor: colors.yellow,
    borderWidth: 3,
    borderColor: '#10131F',
  },
  monsterMouth: {
    width: 52,
    height: 22,
    borderRadius: 999,
    backgroundColor: '#10131F',
    borderWidth: 3,
    borderColor: colors.coral,
  },
  popText: {
    position: 'absolute',
    bottom: 24,
    color: colors.yellow,
    fontSize: 48,
    fontWeight: '900',
    letterSpacing: 0,
    textAlign: 'center',
  },
});
