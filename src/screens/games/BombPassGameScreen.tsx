import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { GameHeader } from '@/components/GameHeader';
import { GameMenu } from '@/components/GameMenu';
import { HugeTurnDisplay } from '@/components/HugeTurnDisplay';
import { PrimaryActionButton } from '@/components/PrimaryActionButton';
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
  const players = state.players;
  const currentPlayer = players[state.currentPlayerIndex] ?? players[0] ?? 1;
  const nextPlayer = players[(state.currentPlayerIndex + 1) % players.length];

  const restartGame = () => {
    setRemainingPasses(createPassCount(players.length));
  };

  const passBomb = () => {
    const nextRemaining = remainingPasses - 1;
    if (nextRemaining <= 0) {
      void triggerWarning(state.vibrationEnabled);
      dispatch({ type: 'finishRound', penaltyPlayer: currentPlayer });
      router.replace('/result');
      return;
    }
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

        <View style={styles.bombWrap}>
          <View style={styles.fuse} />
          <View style={styles.bomb}>
            <Text style={styles.bombText}>TICK</Text>
            <Text style={styles.timerText}>{remainingPasses}</Text>
          </View>
        </View>

        <PrimaryActionButton title="넘기기" subtitle="다음 참가자에게 폭탄을 넘겨요" onPress={passBomb} variant="coral" />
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
  bombWrap: {
    flex: 1,
    minHeight: 280,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fuse: {
    width: 18,
    height: 70,
    borderRadius: 9,
    backgroundColor: colors.yellow,
    transform: [{ rotate: '18deg' }],
    marginBottom: -12,
  },
  bomb: {
    width: 230,
    height: 230,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 5,
    borderColor: colors.coral,
    borderRadius: 115,
    backgroundColor: colors.surface,
    gap: spacing.xs,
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
