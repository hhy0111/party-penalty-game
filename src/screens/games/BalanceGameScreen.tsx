import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { GameHeader } from '@/components/GameHeader';
import { GameMenu } from '@/components/GameMenu';
import { HugeTurnDisplay } from '@/components/HugeTurnDisplay';
import { PrimaryActionButton } from '@/components/PrimaryActionButton';
import { Screen } from '@/components/Screen';
import { BALANCE_QUESTIONS, type BalanceQuestion } from '@/data/questions';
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
  const players = state.players;
  const activePlayer = players[activeIndex] ?? players[0] ?? 1;
  const nextPlayer = players[(activeIndex + 1) % players.length];

  const finishWithChoices = (nextChoices: { A: number[]; B: number[] }) => {
    const penaltyPlayer = resolveBalanceTarget(nextChoices, players);
    dispatch({ type: 'finishRound', penaltyPlayer });
    router.replace('/result');
  };

  const choose = (side: 'A' | 'B') => {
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
    <Screen>
      <View style={styles.container}>
        <GameHeader
          gameName="밸런스 소수결"
          currentPlayerNumber={activePlayer}
          nextPlayerNumber={nextPlayer}
          onMenuPress={() => setMenuVisible(true)}
        />

        <HugeTurnDisplay label="선택할 참가자" playerNumber={activePlayer} accentColor={colors.mint} />

        <View style={styles.questionCard}>
          <Text style={styles.optionLabel}>A</Text>
          <Text style={styles.optionText}>{question.optionA}</Text>
          <View style={styles.divider} />
          <Text style={styles.optionLabel}>B</Text>
          <Text style={styles.optionText}>{question.optionB}</Text>
        </View>

        <View style={styles.actions}>
          <PrimaryActionButton title="A 선택" onPress={() => choose('A')} variant="mint" style={styles.choiceButton} />
          <PrimaryActionButton title="B 선택" onPress={() => choose('B')} variant="yellow" style={styles.choiceButton} />
        </View>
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
  questionCard: {
    flex: 1,
    minHeight: 230,
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.border,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    padding: spacing.lg,
    gap: spacing.sm,
  },
  optionLabel: {
    color: colors.yellow,
    fontSize: 18,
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
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: spacing.sm,
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  choiceButton: {
    flex: 1,
  },
});
