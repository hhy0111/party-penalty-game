import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { GameHeader } from '@/components/GameHeader';
import { GameMenu } from '@/components/GameMenu';
import { HugeTurnDisplay } from '@/components/HugeTurnDisplay';
import { PrimaryActionButton } from '@/components/PrimaryActionButton';
import { Screen } from '@/components/Screen';
import { triggerWarning } from '@/services/hapticsService';
import { useGameStore } from '@/store/gameStore';
import { colors, radius, spacing } from '@/theme/theme';

const SLOT_COUNT = 10;

function createDangerSlot() {
  return Math.floor(Math.random() * SLOT_COUNT);
}

export function BarrelMonsterGameScreen() {
  const { state, dispatch } = useGameStore();
  const [menuVisible, setMenuVisible] = useState(false);
  const [dangerSlot, setDangerSlot] = useState(createDangerSlot);
  const [usedSlots, setUsedSlots] = useState<number[]>([]);
  const players = state.players;
  const currentPlayer = players[state.currentPlayerIndex] ?? players[0] ?? 1;
  const nextPlayer = players[(state.currentPlayerIndex + 1) % players.length];

  const restartGame = () => {
    setDangerSlot(createDangerSlot());
    setUsedSlots([]);
  };

  const pressSlot = (slotIndex: number) => {
    if (slotIndex === dangerSlot) {
      void triggerWarning(state.vibrationEnabled);
      dispatch({ type: 'finishRound', penaltyPlayer: currentPlayer });
      router.replace('/result');
      return;
    }
    setUsedSlots((current) => [...current, slotIndex]);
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
          gameName="술통 몬스터"
          currentPlayerNumber={currentPlayer}
          nextPlayerNumber={nextPlayer}
          onMenuPress={() => setMenuVisible(true)}
        />

        <HugeTurnDisplay label="현재 차례" playerNumber={currentPlayer} accentColor={colors.coral} />

        <View style={styles.barrel}>
          <Text style={styles.face}>O_O</Text>
          <View style={styles.slotGrid}>
            {Array.from({ length: SLOT_COUNT }).map((_, index) => {
              const used = usedSlots.includes(index);
              return (
                <Pressable
                  key={index}
                  accessibilityRole="button"
                  disabled={used}
                  onPress={() => pressSlot(index)}
                  style={({ pressed }) => [styles.slot, used ? styles.usedSlot : null, pressed && !used ? styles.pressed : null]}
                >
                  <Text style={styles.slotText}>{`슬롯 ${index + 1}`}</Text>
                </Pressable>
              );
            })}
          </View>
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
  barrel: {
    flex: 1,
    minHeight: 320,
    justifyContent: 'center',
    borderWidth: 4,
    borderColor: colors.coral,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    padding: spacing.md,
    gap: spacing.md,
  },
  face: {
    color: colors.yellow,
    fontSize: 42,
    fontWeight: '900',
    letterSpacing: 0,
    textAlign: 'center',
  },
  slotGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  slot: {
    width: 96,
    minHeight: 60,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.yellow,
    borderRadius: radius.sm,
    backgroundColor: colors.background,
  },
  usedSlot: {
    opacity: 0.35,
  },
  slotText: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '900',
    letterSpacing: 0,
    textAlign: 'center',
  },
  pressed: {
    opacity: 0.78,
  },
});
