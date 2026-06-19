import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { GameHeader } from '@/components/GameHeader';
import { GameMenu } from '@/components/GameMenu';
import { GameStage } from '@/components/GameStage';
import { HugeTurnDisplay } from '@/components/HugeTurnDisplay';
import { PenaltyRevealOverlay } from '@/components/PenaltyRevealOverlay';
import { PrimaryActionButton } from '@/components/PrimaryActionButton';
import { Screen } from '@/components/Screen';
import { TurnGateOverlay } from '@/components/TurnGateOverlay';
import { BALANCE_QUESTIONS, type BalanceQuestion } from '@/data/questions';
import { usePenaltyReveal } from '@/hooks/usePenaltyReveal';
import { resolveBalanceTarget } from '@/services/gameEngine';
import { useGameStore } from '@/store/gameStore';
import { colors, radius, spacing } from '@/theme/theme';

function getRandomIndex(length: number) {
  return Math.floor(Math.random() * length);
}

export function BalanceGameScreen() {
  const { state, dispatch } = useGameStore();
  const [menuVisible, setMenuVisible] = useState(false);
  const [question, setQuestion] = useState<BalanceQuestion>(() => BALANCE_QUESTIONS[getRandomIndex(BALANCE_QUESTIONS.length)]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [choices, setChoices] = useState<{ A: number[]; B: number[] }>({ A: [], B: [] });
  const { cancelPenaltyReveal, finishWithPenaltyReveal, isPenaltyRevealing, penaltyRevealPlayer } = usePenaltyReveal({ dispatch });
  const players = state.players;
  const activePlayer = players[activeIndex] ?? players[0] ?? 1;
  const nextPlayer = players[(activeIndex + 1) % players.length];

  const finishWithChoices = (nextChoices: { A: number[]; B: number[] }) => {
    const penaltyPlayer = resolveBalanceTarget(nextChoices, players);
    finishWithPenaltyReveal(penaltyPlayer);
  };

  const choose = (side: 'A' | 'B') => {
    if (isPenaltyRevealing) {
      return;
    }
    const player = players[activeIndex];
    if (!player) {
      return;
    }
    const nextChoices = {
      A: side === 'A' ? [...choices.A, player] : choices.A,
      B: side === 'B' ? [...choices.B, player] : choices.B,
    };

    if (activeIndex >= players.length - 1) {
      finishWithChoices(nextChoices);
      return;
    }

    setChoices(nextChoices);
    setActiveIndex((current) => current + 1);
  };

  const restartGame = () => {
    setQuestion(BALANCE_QUESTIONS[getRandomIndex(BALANCE_QUESTIONS.length)]);
    setActiveIndex(0);
    setChoices({ A: [], B: [] });
    cancelPenaltyReveal();
  };

  if (players.length === 0) {
    return (
      <Screen>
        <View style={styles.emptyState}>
          <Text style={styles.title}>참가자를 먼저 선택해 주세요</Text>
          <PrimaryActionButton title="참가자 선택하기" onPress={() => router.push('/player-count')} />
        </View>
      </Screen>
    );
  }

  return (
    <Screen backgroundVariant="gameplay">
      <View style={styles.container}>
        <GameHeader
          gameName="밸런스 소수결"
          currentPlayerNumber={activePlayer}
          nextPlayerNumber={nextPlayer}
          onMenuPress={() => setMenuVisible(true)}
        />

        <HugeTurnDisplay label="선택할 참가자" playerNumber={activePlayer} accentColor={colors.mint} />

        <GameStage variant="balance" style={styles.visualStage} contentStyle={styles.stageContent}>
          <View style={styles.questionCard}>
            <View style={styles.scaleVisual}>
              <View style={styles.scaleBeam} />
              <View style={styles.scaleStand} />
              <View style={[styles.scalePlate, styles.leftPlate]} />
              <View style={[styles.scalePlate, styles.rightPlate]} />
            </View>
            <Pressable
              accessibilityRole="button"
              onPress={() => choose('A')}
              style={({ pressed }) => [styles.optionPanel, styles.optionPanelA, pressed ? styles.pressed : null]}
            >
              <Text style={styles.optionAction}>A 선택</Text>
              <Text style={styles.optionText}>{question.optionA}</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              onPress={() => choose('B')}
              style={({ pressed }) => [styles.optionPanel, styles.optionPanelB, pressed ? styles.pressed : null]}
            >
              <Text style={styles.optionAction}>B 선택</Text>
              <Text style={styles.optionText}>{question.optionB}</Text>
            </Pressable>
          </View>
        </GameStage>
      </View>

      <TurnGateOverlay playerNumber={activePlayer} nextPlayerNumber={nextPlayer} accentColor={colors.mint} turnKey={activeIndex} />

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
    minHeight: 230,
  },
  stageContent: {
    flex: 1,
  },
  questionCard: {
    flex: 1,
    minHeight: 230,
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.border,
    borderRadius: radius.lg,
    backgroundColor: 'rgba(24,28,42,0.7)',
    padding: spacing.lg,
    gap: spacing.sm,
  },
  scaleVisual: {
    height: 58,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scaleBeam: {
    width: 146,
    height: 7,
    borderRadius: 4,
    backgroundColor: colors.mint,
    transform: [{ rotate: '-5deg' }],
  },
  scaleStand: {
    width: 8,
    height: 48,
    marginTop: -4,
    borderRadius: 4,
    backgroundColor: colors.yellow,
  },
  scalePlate: {
    position: 'absolute',
    top: 34,
    width: 48,
    height: 14,
    borderWidth: 3,
    borderColor: colors.yellow,
    borderRadius: radius.sm,
  },
  leftPlate: {
    left: '20%',
  },
  rightPlate: {
    right: '20%',
  },
  optionPanel: {
    minHeight: 96,
    justifyContent: 'center',
    borderWidth: 2,
    borderRadius: radius.md,
    padding: spacing.md,
    gap: spacing.xs,
  },
  optionPanelA: {
    borderColor: colors.mint,
    backgroundColor: 'rgba(32,208,182,0.18)',
  },
  optionPanelB: {
    borderColor: colors.yellow,
    backgroundColor: 'rgba(255,220,94,0.16)',
  },
  optionAction: {
    color: colors.yellow,
    fontSize: 17,
    fontWeight: '900',
    letterSpacing: 0,
  },
  optionText: {
    color: colors.text,
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: 0,
    lineHeight: 30,
  },
  pressed: {
    opacity: 0.82,
  },
});
