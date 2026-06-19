import { useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { GameHeader } from '@/components/GameHeader';
import { GameMenu } from '@/components/GameMenu';
import { ActionHint, ActionHitZone, ActionStage, type ActionFeedback } from '@/components/action/ActionStage';
import { HugeTurnDisplay } from '@/components/HugeTurnDisplay';
import { PenaltyRevealOverlay } from '@/components/PenaltyRevealOverlay';
import { PrimaryActionButton } from '@/components/PrimaryActionButton';
import { Screen } from '@/components/Screen';
import { TurnGateOverlay } from '@/components/TurnGateOverlay';
import { usePenaltyReveal } from '@/hooks/usePenaltyReveal';
import { triggerWarning } from '@/services/hapticsService';
import { useGameStore } from '@/store/gameStore';
import { colors, radius, spacing } from '@/theme/theme';

const TOOTH_COUNT = 12;
const TOOTH_POSITIONS: readonly {
  readonly left: `${number}%`;
  readonly top?: `${number}%`;
  readonly bottom?: `${number}%`;
  readonly rotate: string;
  readonly row: 'upper' | 'lower';
}[] = [
  { left: '10%', top: '8%', rotate: '-15deg', row: 'upper' },
  { left: '23%', top: '3%', rotate: '-8deg', row: 'upper' },
  { left: '36%', top: '2%', rotate: '-3deg', row: 'upper' },
  { left: '49%', top: '4%', rotate: '4deg', row: 'upper' },
  { left: '62%', top: '9%', rotate: '11deg', row: 'upper' },
  { left: '75%', top: '18%', rotate: '19deg', row: 'upper' },
  { left: '14%', bottom: '9%', rotate: '14deg', row: 'lower' },
  { left: '27%', bottom: '4%', rotate: '8deg', row: 'lower' },
  { left: '40%', bottom: '2%', rotate: '2deg', row: 'lower' },
  { left: '53%', bottom: '3%', rotate: '-3deg', row: 'lower' },
  { left: '66%', bottom: '8%', rotate: '-10deg', row: 'lower' },
  { left: '79%', bottom: '18%', rotate: '-18deg', row: 'lower' },
] as const;

function createDangerTooth() {
  return Math.floor(Math.random() * TOOTH_COUNT);
}

export function CrocodileGameScreen() {
  const { state, dispatch } = useGameStore();
  const [menuVisible, setMenuVisible] = useState(false);
  const [dangerTooth, setDangerTooth] = useState(createDangerTooth);
  const [usedTeeth, setUsedTeeth] = useState<number[]>([]);
  const [feedback, setFeedback] = useState<ActionFeedback>('idle');
  const [mouthClosed, setMouthClosed] = useState(false);
  const isProcessingPressRef = useRef(false);
  const { cancelPenaltyReveal, finishWithPenaltyReveal, isPenaltyRevealing, penaltyRevealPlayer } = usePenaltyReveal({
    dispatch,
    preRevealDelayMs: 450,
  });
  const players = state.players;
  const currentPlayer = players[state.currentPlayerIndex] ?? players[0] ?? 1;
  const nextPlayer = players[(state.currentPlayerIndex + 1) % players.length];

  const restartGame = () => {
    setDangerTooth(createDangerTooth());
    setUsedTeeth([]);
    setFeedback('idle');
    setMouthClosed(false);
    isProcessingPressRef.current = false;
    cancelPenaltyReveal();
  };

  const pressTooth = (toothIndex: number) => {
    if (isPenaltyRevealing) {
      return;
    }
    if (isProcessingPressRef.current) {
      return;
    }
    if (mouthClosed) {
      return;
    }
    if (usedTeeth.includes(toothIndex)) {
      return;
    }
    isProcessingPressRef.current = true;
    setUsedTeeth((current) => [...current, toothIndex]);

    if (toothIndex === dangerTooth) {
      setFeedback('danger');
      setMouthClosed(true);
      void triggerWarning(state.vibrationEnabled);
      finishWithPenaltyReveal(currentPlayer);
      return;
    }
    setFeedback('safe');
    dispatch({ type: 'advanceTurn' });
    queueMicrotask(() => {
      isProcessingPressRef.current = false;
    });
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
          gameName="악어 덥석"
          currentPlayerNumber={currentPlayer}
          nextPlayerNumber={nextPlayer}
          onMenuPress={() => setMenuVisible(true)}
        />

        <HugeTurnDisplay label="현재 차례" playerNumber={currentPlayer} accentColor={colors.mint} />

        <ActionStage testID="action-stage-crocodile" variant="crocodile" feedback={feedback} style={styles.visualStage}>
          <ActionHint currentPlayer={currentPlayer}>이빨 하나를 눌러주세요</ActionHint>

          <View style={[styles.crocodileVisual, mouthClosed ? styles.crocodileVisualDanger : null]}>
            <View style={styles.crocodileEyes}>
              <View style={styles.eyeSocket}>
                <View style={styles.eye} />
              </View>
              <View style={styles.eyeSocket}>
                <View style={styles.eye} />
              </View>
            </View>
            <View style={styles.snoutTop}>
              <View style={styles.nostril} />
              <View style={styles.nostril} />
            </View>
            <View
              testID={mouthClosed ? 'crocodile-mouth-closed' : 'crocodile-mouth-open'}
              style={[styles.crocodileMouth, mouthClosed ? styles.crocodileMouthClosed : null]}
            >
              <View style={[styles.upperJaw, mouthClosed ? styles.upperJawClosed : null]} />
              <View style={[styles.lowerJaw, mouthClosed ? styles.lowerJawClosed : null]} />
              <View style={styles.mouthCavity}>
                <View style={styles.tongue} />
                {TOOTH_POSITIONS.map((position, index) => {
                  const used = usedTeeth.includes(index);
                  return (
                    <ActionHitZone
                      key={index}
                      accessibilityLabel={`crocodile tooth ${index + 1}`}
                      testID={`crocodile-tooth-${index + 1}`}
                      onPress={() => pressTooth(index)}
                      disabled={used || mouthClosed}
                      style={[
                        styles.toothHit,
                        position.top ? { top: position.top } : null,
                        position.bottom ? { bottom: position.bottom } : null,
                        { left: position.left, transform: [{ rotate: position.rotate }] },
                      ]}
                    >
                      <View
                        style={[
                          styles.toothShape,
                          position.row === 'upper' ? styles.upperTooth : styles.lowerTooth,
                          used ? styles.toothUsed : null,
                        ]}
                      >
                        {used ? <View testID={`crocodile-tooth-${index + 1}-pressed`} style={styles.toothPressed} /> : null}
                      </View>
                    </ActionHitZone>
                  );
                })}
              </View>
              {mouthClosed ? (
                <View style={styles.snapBurst}>
                  <Text style={styles.snapText}>덥석!</Text>
                </View>
              ) : null}
            </View>
          </View>
        </ActionStage>
      </View>

      <TurnGateOverlay playerNumber={currentPlayer} nextPlayerNumber={nextPlayer} accentColor={colors.mint} />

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
  crocodileVisual: {
    flex: 1,
    minHeight: 320,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(6,45,54,0.45)',
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: 'rgba(32,208,182,0.24)',
    padding: spacing.md,
    position: 'relative',
    overflow: 'hidden',
  },
  crocodileVisualDanger: {
    borderColor: colors.danger,
    backgroundColor: 'rgba(79,20,34,0.52)',
  },
  crocodileEyes: {
    position: 'absolute',
    top: '12%',
    flexDirection: 'row',
    gap: spacing.lg,
    zIndex: 5,
  },
  eyeSocket: {
    width: 58,
    height: 58,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 4,
    borderColor: '#0FAE91',
    backgroundColor: '#53E3B0',
  },
  eye: {
    width: 26,
    height: 26,
    borderRadius: 999,
    backgroundColor: '#10131F',
    borderWidth: 5,
    borderColor: colors.text,
  },
  snoutTop: {
    position: 'absolute',
    top: '24%',
    width: 210,
    height: 82,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xl,
    borderTopLeftRadius: 120,
    borderTopRightRadius: 120,
    borderBottomLeftRadius: 44,
    borderBottomRightRadius: 44,
    backgroundColor: '#28C99B',
    borderWidth: 4,
    borderColor: '#0A8C7E',
    zIndex: 4,
  },
  nostril: {
    width: 18,
    height: 14,
    borderRadius: 999,
    backgroundColor: '#08393F',
  },
  crocodileMouth: {
    width: '96%',
    maxWidth: 430,
    height: 260,
    marginTop: 58,
    position: 'relative',
    justifyContent: 'center',
    zIndex: 3,
  },
  crocodileMouthClosed: {
    transform: [{ scaleY: 0.92 }],
  },
  upperJaw: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    height: 100,
    borderTopLeftRadius: 150,
    borderTopRightRadius: 150,
    borderBottomLeftRadius: 46,
    borderBottomRightRadius: 46,
    backgroundColor: '#25C99B',
    borderWidth: 5,
    borderColor: '#0A8C7E',
    zIndex: 3,
  },
  upperJawClosed: {
    top: 54,
    backgroundColor: '#1DAF88',
  },
  lowerJaw: {
    position: 'absolute',
    left: '4%',
    right: '4%',
    bottom: 0,
    height: 106,
    borderTopLeftRadius: 46,
    borderTopRightRadius: 46,
    borderBottomLeftRadius: 140,
    borderBottomRightRadius: 140,
    backgroundColor: '#2AD3A7',
    borderWidth: 5,
    borderColor: '#0A8C7E',
    zIndex: 3,
  },
  lowerJawClosed: {
    bottom: 52,
    backgroundColor: '#23BF95',
  },
  mouthCavity: {
    position: 'absolute',
    left: '8%',
    right: '8%',
    top: 68,
    bottom: 60,
    borderRadius: 999,
    backgroundColor: '#4D1021',
    borderWidth: 5,
    borderColor: '#1E0911',
    overflow: 'hidden',
    zIndex: 2,
  },
  tongue: {
    position: 'absolute',
    left: '18%',
    right: '18%',
    bottom: 8,
    height: 45,
    borderRadius: 999,
    backgroundColor: '#FF6F82',
    opacity: 0.9,
  },
  toothHit: {
    position: 'absolute',
    width: 58,
    height: 68,
    minHeight: 68,
    borderWidth: 0,
    backgroundColor: 'transparent',
    padding: 0,
    zIndex: 6,
  },
  toothShape: {
    width: 38,
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFF7D1',
    borderWidth: 2,
    borderColor: colors.text,
    shadowColor: '#000',
    shadowOpacity: 0.22,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
  },
  upperTooth: {
    borderTopLeftRadius: 8,
    borderTopRightRadius: 8,
    borderBottomLeftRadius: 22,
    borderBottomRightRadius: 22,
  },
  lowerTooth: {
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    borderBottomLeftRadius: 8,
    borderBottomRightRadius: 8,
  },
  toothUsed: {
    height: 30,
    marginTop: 14,
    backgroundColor: colors.mint,
    borderColor: '#BFFFF2',
  },
  toothPressed: {
    width: 10,
    height: 10,
    borderRadius: 999,
    backgroundColor: colors.background,
    opacity: 0.35,
  },
  snapBurst: {
    position: 'absolute',
    left: '19%',
    right: '19%',
    top: '33%',
    height: 88,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.xl,
    borderWidth: 4,
    borderColor: colors.yellow,
    backgroundColor: 'rgba(255,54,95,0.86)',
    zIndex: 12,
  },
  snapText: {
    color: colors.yellow,
    fontSize: 44,
    fontWeight: '900',
    letterSpacing: 0,
    textAlign: 'center',
  },
});
