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
import { TRUTH_QUESTIONS, type TruthIntensity } from '@/data/questions';
import { usePenaltyReveal } from '@/hooks/usePenaltyReveal';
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
  const { cancelPenaltyReveal, finishWithPenaltyReveal, isPenaltyRevealing, penaltyRevealPlayer } = usePenaltyReveal({ dispatch });
  const players = state.players;
  const currentPlayer = players[state.currentPlayerIndex] ?? players[0] ?? 1;
  const nextPlayer = players[(state.currentPlayerIndex + 1) % players.length];

  const finishCurrentPlayer = () => {
    finishWithPenaltyReveal(currentPlayer);
  };

  const showTruth = () => {
    if (isPenaltyRevealing) {
      return;
    }
    const questions = TRUTH_QUESTIONS[intensity];
    setQuestion(questions[getRandomIndex(questions.length)]);
  };

  const completeTruth = () => {
    if (isPenaltyRevealing) {
      return;
    }
    setQuestion(null);
    dispatch({ type: 'advanceTurn' });
  };

  const restartGame = () => {
    setIntensity('mild');
    setQuestion(null);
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

        <GameStage variant="truth" style={styles.visualStage} contentStyle={styles.stageContent}>
          <View style={styles.questionCard}>
            <View style={styles.questionBubble}>
              <Text style={styles.questionMark}>?</Text>
            </View>
            <Text style={styles.questionTitle}>{question ? '진실 질문' : '선택 대기'}</Text>
            <Text style={styles.questionText}>
              {question ?? '진실을 누르면 질문이 열리고, 벌칙을 누르면 바로 대상이 됩니다.'}
            </Text>
          </View>
        </GameStage>

        {question ? (
          <View style={styles.choiceDock}>
            <Pressable
              accessibilityRole="button"
              onPress={completeTruth}
              style={({ pressed }) => [styles.choiceCard, styles.truthCard, pressed ? styles.pressed : null]}
            >
              <Text style={styles.choiceTitle}>답변 완료</Text>
              <Text style={styles.choiceSubtitle}>다음 참가자</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              onPress={finishCurrentPlayer}
              style={({ pressed }) => [styles.choiceCard, styles.penaltyCard, pressed ? styles.pressed : null]}
            >
              <Text style={styles.choiceTitle}>답변 거절</Text>
              <Text style={styles.choiceSubtitle}>벌칙 대상</Text>
            </Pressable>
          </View>
        ) : (
          <View style={styles.choiceDock}>
            <Pressable
              accessibilityRole="button"
              onPress={showTruth}
              style={({ pressed }) => [styles.choiceCard, styles.truthCard, pressed ? styles.pressed : null]}
            >
              <Text style={styles.choiceTitle}>진실</Text>
              <Text style={styles.choiceSubtitle}>질문 열기</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              onPress={finishCurrentPlayer}
              style={({ pressed }) => [styles.choiceCard, styles.penaltyCard, pressed ? styles.pressed : null]}
            >
              <Text style={styles.choiceTitle}>벌칙</Text>
              <Text style={styles.choiceSubtitle}>바로 대상</Text>
            </Pressable>
          </View>
        )}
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
    minHeight: 210,
  },
  stageContent: {
    flex: 1,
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
    backgroundColor: 'rgba(24,28,42,0.72)',
    padding: spacing.lg,
    gap: spacing.sm,
  },
  questionBubble: {
    width: 76,
    height: 76,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 4,
    borderColor: colors.coral,
    borderRadius: 38,
    backgroundColor: colors.background,
  },
  questionMark: {
    color: colors.yellow,
    fontSize: 44,
    fontWeight: '900',
    letterSpacing: 0,
    lineHeight: 50,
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
  choiceDock: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  choiceCard: {
    flex: 1,
    minHeight: 96,
    justifyContent: 'center',
    borderWidth: 2,
    borderRadius: radius.md,
    padding: spacing.md,
    gap: spacing.xs,
  },
  truthCard: {
    borderColor: colors.mint,
    backgroundColor: 'rgba(32,208,182,0.2)',
  },
  penaltyCard: {
    borderColor: colors.coral,
    backgroundColor: 'rgba(255,77,109,0.2)',
  },
  choiceTitle: {
    color: colors.text,
    fontSize: 24,
    fontWeight: '900',
    letterSpacing: 0,
    textAlign: 'center',
  },
  choiceSubtitle: {
    color: colors.mutedText,
    fontSize: 14,
    fontWeight: '800',
    letterSpacing: 0,
    textAlign: 'center',
  },
  pressed: {
    opacity: 0.82,
  },
});
