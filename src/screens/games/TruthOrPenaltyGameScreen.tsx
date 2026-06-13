import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { GameHeader } from '@/components/GameHeader';
import { GameMenu } from '@/components/GameMenu';
import { HugeTurnDisplay } from '@/components/HugeTurnDisplay';
import { PrimaryActionButton } from '@/components/PrimaryActionButton';
import { Screen } from '@/components/Screen';
import { TRUTH_QUESTIONS, type TruthIntensity } from '@/data/questions';
import { useGameStore } from '@/store/gameStore';
import { colors, radius, spacing } from '@/theme/theme';

const INTENSITIES: { key: TruthIntensity; label: string }[] = [
  { key: 'mild', label: '순한맛' },
  { key: 'normal', label: '보통맛' },
  { key: 'spicy', label: '매운맛' },
];

function getRandomIndex(length: number) {
  return Math.floor(Math.random() * length);
}

export function TruthOrPenaltyGameScreen() {
  const { state, dispatch } = useGameStore();
  const [menuVisible, setMenuVisible] = useState(false);
  const [intensity, setIntensity] = useState<TruthIntensity>('mild');
  const [question, setQuestion] = useState<string | null>(null);
  const players = state.players;
  const currentPlayer = players[state.currentPlayerIndex] ?? players[0] ?? 1;
  const nextPlayer = players[(state.currentPlayerIndex + 1) % players.length];

  const finishCurrentPlayer = () => {
    dispatch({ type: 'finishRound', penaltyPlayer: currentPlayer });
    router.replace('/result');
  };

  const showTruth = () => {
    const questions = TRUTH_QUESTIONS[intensity];
    setQuestion(questions[getRandomIndex(questions.length)]);
  };

  const restartGame = () => {
    setIntensity('mild');
    setQuestion(null);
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
          gameName="진실 혹은 벌칙"
          currentPlayerNumber={currentPlayer}
          nextPlayerNumber={nextPlayer}
          onMenuPress={() => setMenuVisible(true)}
        />

        <HugeTurnDisplay label="현재 참가자" playerNumber={currentPlayer} accentColor={colors.coral} />

        <View style={styles.intensityRow}>
          {INTENSITIES.map((item) => (
            <Pressable
              key={item.key}
              accessibilityRole="button"
              onPress={() => {
                setIntensity(item.key);
                setQuestion(null);
              }}
              style={({ pressed }) => [
                styles.intensityButton,
                intensity === item.key ? styles.activeIntensity : null,
                pressed ? styles.pressed : null,
              ]}
            >
              <Text style={styles.intensityText}>{item.label}</Text>
            </Pressable>
          ))}
        </View>

        <View style={styles.questionCard}>
          <Text style={styles.questionTitle}>{question ? '질문' : '선택'}</Text>
          <Text style={styles.questionText}>{question ?? '진실을 고르면 질문이 나옵니다'}</Text>
        </View>

        <View style={styles.actions}>
          <PrimaryActionButton title="진실" onPress={showTruth} variant="mint" style={styles.choiceButton} />
          <PrimaryActionButton title="벌칙" onPress={finishCurrentPlayer} variant="coral" style={styles.choiceButton} />
        </View>

        {question ? <PrimaryActionButton title="답변 거절" onPress={finishCurrentPlayer} variant="ghost" /> : null}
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
  intensityRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  intensityButton: {
    flex: 1,
    minHeight: 52,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.sm,
    backgroundColor: colors.surfaceStrong,
    paddingHorizontal: spacing.sm,
  },
  activeIntensity: {
    borderColor: colors.yellow,
    backgroundColor: colors.surface,
  },
  intensityText: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '900',
    letterSpacing: 0,
    textAlign: 'center',
  },
  questionCard: {
    flex: 1,
    minHeight: 210,
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.border,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    padding: spacing.lg,
    gap: spacing.sm,
  },
  questionTitle: {
    color: colors.yellow,
    fontSize: 18,
    fontWeight: '900',
    letterSpacing: 0,
  },
  questionText: {
    color: colors.text,
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: 0,
    lineHeight: 30,
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  choiceButton: {
    flex: 1,
  },
  pressed: {
    opacity: 0.82,
  },
});
