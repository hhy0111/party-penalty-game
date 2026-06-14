import { useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { GameHeader } from '@/components/GameHeader';
import { GameMenu } from '@/components/GameMenu';
import { ActionHint, ActionHitZone, ActionStage, type ActionFeedback } from '@/components/action/ActionStage';
import { HugeTurnDisplay } from '@/components/HugeTurnDisplay';
import { PrimaryActionButton } from '@/components/PrimaryActionButton';
import { Screen } from '@/components/Screen';
import { triggerWarning } from '@/services/hapticsService';
import { useGameStore } from '@/store/gameStore';
import { colors, radius, spacing } from '@/theme/theme';

const TOOTH_COUNT = 12;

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
  const players = state.players;
  const currentPlayer = players[state.currentPlayerIndex] ?? players[0] ?? 1;
  const nextPlayer = players[(state.currentPlayerIndex + 1) % players.length];

  const restartGame = () => {
    setDangerTooth(createDangerTooth());
    setUsedTeeth([]);
    setFeedback('idle');
    setMouthClosed(false);
    isProcessingPressRef.current = false;
  };

  const pressTooth = (toothIndex: number) => {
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
      dispatch({ type: 'finishRound', penaltyPlayer: currentPlayer });
      router.replace('/result');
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
    <Screen>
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

          <View style={styles.crocodileVisual}>
            <View style={styles.eyeRow}>
              <View style={styles.eye} />
              <View style={styles.eye} />
            </View>
            <View testID={mouthClosed ? 'crocodile-mouth-closed' : 'crocodile-mouth-open'} style={[styles.mouth, mouthClosed ? styles.mouthClosed : styles.mouthOpen]}>
              <View style={styles.toothLayout}>
                {Array.from({ length: TOOTH_COUNT }).map((_, index) => {
                  const used = usedTeeth.includes(index);
                  return (
                    <ActionHitZone
                      key={index}
                      accessibilityLabel={`crocodile tooth ${index + 1}`}
                      testID={`crocodile-tooth-${index + 1}`}
                      onPress={() => pressTooth(index)}
                      disabled={used || mouthClosed}
                      style={styles.tooth}
                    >
                      {used ? <View testID={`crocodile-tooth-${index + 1}-pressed`} style={styles.toothPressed} /> : null}
                    </ActionHitZone>
                  );
                })}
              </View>
            </View>
          </View>
        </ActionStage>
      </View>

      <GameMenu
        visible={menuVisible}
        onClose={() => setMenuVisible(false)}
        onReselectPlayers={() => router.push('/player-count')}
        onReselectGame={() => router.push('/game-list')}
        onShowIntro={() => router.push('/game-intro')}
        onRestartGame={restartGame}
        onGoMain={() => router.push('/')}
      />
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
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: colors.border,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    padding: spacing.md,
    gap: spacing.md,
  },
  eyeRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: spacing.xl,
  },
  eye: {
    width: 34,
    height: 34,
    borderWidth: 5,
    borderColor: colors.mint,
    borderRadius: 17,
    backgroundColor: colors.yellow,
  },
  mouth: {
    borderWidth: 5,
    minHeight: 214,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: radius.xl,
    padding: spacing.md,
  },
  mouthOpen: {
    borderColor: colors.mint,
    backgroundColor: colors.background,
  },
  mouthClosed: {
    borderColor: colors.danger,
    backgroundColor: 'rgba(255,54,95,0.14)',
  },
  toothLayout: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: spacing.sm,
    borderColor: colors.coral,
  },
  tooth: {
    width: 82,
    minHeight: 58,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.border,
    borderRadius: radius.sm,
    backgroundColor: colors.text,
  },
  toothPressed: {
    width: 12,
    height: 12,
    borderRadius: 999,
    backgroundColor: colors.mint,
  },
});
