import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { GameHeader } from '@/components/GameHeader';
import { GameMenu } from '@/components/GameMenu';
import { HugeTurnDisplay } from '@/components/HugeTurnDisplay';
import { PrimaryActionButton } from '@/components/PrimaryActionButton';
import { Screen } from '@/components/Screen';
import { useGameStore } from '@/store/gameStore';
import { colors, radius, spacing } from '@/theme/theme';

function getRandomIndex(length: number) {
  return Math.floor(Math.random() * length);
}

export function RouletteGameScreen() {
  const { state, dispatch } = useGameStore();
  const [menuVisible, setMenuVisible] = useState(false);
  const [selectedPlayer, setSelectedPlayer] = useState<number | null>(null);
  const players = state.players;
  const currentPlayer = players[state.currentPlayerIndex] ?? players[0] ?? 1;
  const nextPlayer = players[(state.currentPlayerIndex + 1) % players.length];

  const restartGame = () => {
    setSelectedPlayer(null);
  };

  const finishWithRandomPlayer = () => {
    if (players.length === 0) {
      return;
    }
    const penaltyPlayer = players[getRandomIndex(players.length)];
    setSelectedPlayer(penaltyPlayer);
    dispatch({ type: 'finishRound', penaltyPlayer });
    router.replace('/result');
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
          gameName="운명의 룰렛"
          currentPlayerNumber={currentPlayer}
          nextPlayerNumber={nextPlayer}
          onMenuPress={() => setMenuVisible(true)}
        />

        <HugeTurnDisplay label="현재 차례" playerNumber={currentPlayer} accentColor={colors.yellow} />

        <View style={styles.roulette}>
          {players.map((player, index) => (
            <View
              key={player}
              style={[
                styles.segment,
                index % 2 === 0 ? styles.segmentCoral : styles.segmentMint,
                selectedPlayer === player ? styles.selectedSegment : null,
              ]}
            >
              <Text style={styles.segmentText}>{`${player}번`}</Text>
            </View>
          ))}
          <View style={styles.pointer}>
            <Text style={styles.pointerText}>!</Text>
          </View>
        </View>

        <PrimaryActionButton title="돌리기" subtitle="무작위 벌칙 대상을 정해요" onPress={finishWithRandomPlayer} variant="yellow" />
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
  roulette: {
    flex: 1,
    minHeight: 280,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    borderWidth: 4,
    borderColor: colors.yellow,
    borderRadius: 180,
    backgroundColor: colors.surface,
    padding: spacing.lg,
  },
  segment: {
    width: 92,
    minHeight: 72,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.background,
    borderRadius: radius.sm,
  },
  segmentCoral: {
    backgroundColor: colors.coral,
  },
  segmentMint: {
    backgroundColor: colors.mint,
  },
  selectedSegment: {
    borderColor: colors.yellow,
    transform: [{ scale: 1.06 }],
  },
  segmentText: {
    color: colors.background,
    fontSize: 20,
    fontWeight: '900',
    letterSpacing: 0,
  },
  pointer: {
    position: 'absolute',
    width: 58,
    height: 58,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: colors.text,
    borderRadius: 29,
    backgroundColor: colors.background,
  },
  pointerText: {
    color: colors.yellow,
    fontSize: 34,
    fontWeight: '900',
    letterSpacing: 0,
  },
});
