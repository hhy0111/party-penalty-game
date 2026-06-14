import { useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { GameHeader } from '@/components/GameHeader';
import { GameMenu } from '@/components/GameMenu';
import { ActionHint, ActionHitZone, ActionStage, type ActionFeedback } from '@/components/action/ActionStage';
import { PrimaryActionButton } from '@/components/PrimaryActionButton';
import { HugeTurnDisplay } from '@/components/HugeTurnDisplay';
import { Screen } from '@/components/Screen';
import { triggerWarning } from '@/services/hapticsService';
import { useGameStore } from '@/store/gameStore';
import { colors, radius, spacing } from '@/theme/theme';

function createPassCount(playerCount: number) {
  const safePlayerCount = Math.max(playerCount, 2);
  const min = safePlayerCount + 2;
  const max = safePlayerCount * 3;
  return min + Math.floor(Math.random() * (max - min + 1));
}

export function BombPassGameScreen() {
  const { state, dispatch } = useGameStore();
  const [menuVisible, setMenuVisible] = useState(false);
  const [remainingPasses, setRemainingPasses] = useState(() => createPassCount(state.players.length));
  const [feedback, setFeedback] = useState<ActionFeedback>('idle');
  const isProcessingPressRef = useRef(false);
  const players = state.players;
  const currentPlayer = players[state.currentPlayerIndex] ?? players[0] ?? 1;
  const nextPlayer = players[(state.currentPlayerIndex + 1) % players.length];

  const restartGame = () => {
    setRemainingPasses(createPassCount(players.length));
    setFeedback('idle');
    isProcessingPressRef.current = false;
  };

  const passBomb = () => {
    if (feedback === 'danger' || (isProcessingPressRef.current && remainingPasses > 2)) {
      return;
    }

    isProcessingPressRef.current = true;
    queueMicrotask(() => {
      isProcessingPressRef.current = false;
    });

    const nextRemaining = remainingPasses - 1;
    if (nextRemaining <= 0) {
      setFeedback('danger');
      void triggerWarning(state.vibrationEnabled);
      dispatch({ type: 'finishRound', penaltyPlayer: currentPlayer });
      router.replace('/result');
      return;
    }

    setFeedback(nextRemaining <= 2 ? 'active' : 'safe');
    setRemainingPasses(nextRemaining);
    dispatch({ type: 'advanceTurn' });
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
          gameName="폭탄 돌리기"
          currentPlayerNumber={currentPlayer}
          nextPlayerNumber={nextPlayer}
          onMenuPress={() => setMenuVisible(true)}
        />

        <HugeTurnDisplay label="현재 보유자" playerNumber={currentPlayer} accentColor={colors.coral} />

        <ActionStage testID="action-stage-bomb" variant="bomb" feedback={feedback} style={styles.visualStage}>
          <ActionHint currentPlayer={currentPlayer}>폭탄을 눌러 다음 사람에게 넘겨주세요</ActionHint>
          <ActionHitZone
            accessibilityLabel="폭탄 넘기기"
            disabled={feedback === 'danger'}
            onPress={passBomb}
            style={[styles.bombButton, remainingPasses <= 2 ? styles.warningBomb : null]}
            testID="bomb-object"
          >
            <View style={styles.fuse} />
            <View style={styles.bombCore}>
              <Text style={styles.bombText}>{remainingPasses <= 2 ? 'FAST' : 'TICK'}</Text>
              <Text testID="bomb-countdown" style={styles.timerText}>{remainingPasses}</Text>
            </View>
          </ActionHitZone>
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
    minHeight: 280,
  },
  bombButton: {
    flex: 1,
    minHeight: 280,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 5,
    borderRadius: 115,
    borderColor: colors.coral,
    gap: spacing.xs,
    backgroundColor: colors.surface,
    padding: spacing.lg,
  },
  warningBomb: {
    borderColor: colors.danger,
    backgroundColor: 'rgba(255, 54, 95, 0.16)',
  },
  fuse: {
    width: 18,
    height: 70,
    borderRadius: 9,
    backgroundColor: colors.yellow,
    transform: [{ rotate: '18deg' }],
    marginBottom: -12,
  },
  bombCore: {
    width: 230,
    height: 230,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 5,
    borderColor: colors.coral,
    borderRadius: 115,
    gap: spacing.xs,
    backgroundColor: colors.surface,
  },
  bombText: {
    color: colors.mutedText,
    fontSize: 22,
    fontWeight: '900',
    letterSpacing: 0,
  },
  timerText: {
    color: colors.yellow,
    fontSize: 72,
    fontWeight: '900',
    letterSpacing: 0,
    lineHeight: 82,
  },
});

