import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { GameHeader } from '@/components/GameHeader';
import { GameMenu } from '@/components/GameMenu';
import { GameStage } from '@/components/GameStage';
import { HugeTurnDisplay } from '@/components/HugeTurnDisplay';
import { PenaltyRevealOverlay } from '@/components/PenaltyRevealOverlay';
import { PrimaryActionButton } from '@/components/PrimaryActionButton';
import { Screen } from '@/components/Screen';
import { TurnGateOverlay } from '@/components/TurnGateOverlay';
import { FINGER_QUESTIONS } from '@/data/questions';
import { usePenaltyReveal } from '@/hooks/usePenaltyReveal';
import { useGameStore } from '@/store/gameStore';
import { colors, radius, spacing } from '@/theme/theme';

function createFingerCounts(players: number[]) {
  return Object.fromEntries(players.map((player) => [player, 5]));
}

function playerLabel(player: number) {
  return `${player}번`;
}

export function FingerFoldGameScreen() {
  const { state, dispatch } = useGameStore();
  const [menuVisible, setMenuVisible] = useState(false);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [fingerCounts, setFingerCounts] = useState<Record<number, number>>(() => createFingerCounts(state.players));
  const [foldedThisQuestion, setFoldedThisQuestion] = useState<number[]>([]);
  const { cancelPenaltyReveal, finishWithPenaltyReveal, isPenaltyRevealing, penaltyRevealPlayer } = usePenaltyReveal({ dispatch });
  const players = state.players;
  const currentPlayer = players[state.currentPlayerIndex] ?? players[0] ?? 1;
  const nextPlayer = players[(state.currentPlayerIndex + 1) % players.length];

  const foldFinger = (player: number) => {
    if (isPenaltyRevealing) {
      return;
    }
    if (foldedThisQuestion.includes(player)) {
      return;
    }
    const nextCount = Math.max((fingerCounts[player] ?? 5) - 1, 0);
    const nextCounts = { ...fingerCounts, [player]: nextCount };
    setFingerCounts(nextCounts);
    setFoldedThisQuestion((current) => [...current, player]);

    if (nextCount === 0) {
      finishWithPenaltyReveal(player);
    }
  };

  const nextQuestion = () => {
    setQuestionIndex((current) => (current + 1) % FINGER_QUESTIONS.length);
    setFoldedThisQuestion([]);
  };

  const restartGame = () => {
    setQuestionIndex(0);
    setFingerCounts(createFingerCounts(players));
    setFoldedThisQuestion([]);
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
          gameName="손가락 접기"
          currentPlayerNumber={currentPlayer}
          nextPlayerNumber={nextPlayer}
          onMenuPress={() => setMenuVisible(true)}
        />

        <HugeTurnDisplay label="진행 참가자" playerNumber={currentPlayer} accentColor={colors.mint} />

        <GameStage variant="finger" style={styles.visualStage}>
          <View style={styles.questionCard}>
            <View style={styles.handVisual}>
              {Array.from({ length: 5 }).map((_, index) => (
                <View key={index} style={[styles.finger, index === 2 ? styles.tallFinger : null]} />
              ))}
            </View>
            <Text style={styles.questionTitle}>질문</Text>
            <Text style={styles.questionText}>{FINGER_QUESTIONS[questionIndex]}</Text>
          </View>
        </GameStage>

        <View style={styles.statusHeader}>
          <Text style={styles.sectionTitle}>남은 손가락</Text>
        </View>

        <View style={styles.playerGrid}>
          {players.map((player) => {
            const remainingFingers = fingerCounts[player] ?? 5;
            const folded = foldedThisQuestion.includes(player);
            return (
              <PrimaryActionButton
                key={player}
                title={playerLabel(player)}
                subtitle={folded ? `접음 · ${remainingFingers}개` : `${remainingFingers}개`}
                onPress={() => foldFinger(player)}
                variant={folded ? 'mint' : 'ghost'}
                style={[styles.playerButton, folded ? styles.foldedPlayerButton : null]}
                disabled={remainingFingers === 0 || isPenaltyRevealing}
              />
            );
          })}
        </View>

        <PrimaryActionButton title="다음 질문" onPress={nextQuestion} variant="yellow" />
      </View>

      <TurnGateOverlay playerNumber={currentPlayer} nextPlayerNumber={nextPlayer} accentColor={colors.mint} turnKey={questionIndex} />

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
    minHeight: 130,
  },
  questionCard: {
    minHeight: 130,
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.border,
    borderRadius: radius.lg,
    backgroundColor: 'rgba(24,28,42,0.72)',
    padding: spacing.lg,
    gap: spacing.sm,
  },
  handVisual: {
    height: 42,
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 5,
  },
  finger: {
    width: 16,
    height: 30,
    borderTopLeftRadius: 10,
    borderTopRightRadius: 10,
    backgroundColor: colors.mint,
  },
  tallFinger: {
    height: 40,
    backgroundColor: colors.yellow,
  },
  questionTitle: {
    color: colors.yellow,
    fontSize: 18,
    fontWeight: '900',
    letterSpacing: 0,
  },
  questionText: {
    color: colors.text,
    fontSize: 20,
    fontWeight: '800',
    letterSpacing: 0,
    lineHeight: 28,
  },
  statusHeader: {
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    paddingBottom: spacing.xs,
  },
  sectionTitle: {
    color: colors.text,
    fontSize: 20,
    fontWeight: '900',
    letterSpacing: 0,
  },
  playerGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  playerButton: {
    minWidth: 104,
    flexGrow: 1,
  },
  foldedPlayerButton: {
    borderColor: colors.mint,
  },
});
