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

const TOOTH_COUNT = 12;

function createDangerTooth() {
  return Math.floor(Math.random() * TOOTH_COUNT);
}

export function CrocodileGameScreen() {
  const { state, dispatch } = useGameStore();
  const [menuVisible, setMenuVisible] = useState(false);
  const [dangerTooth, setDangerTooth] = useState(createDangerTooth);
  const [usedTeeth, setUsedTeeth] = useState<number[]>([]);
  const players = state.players;
  const currentPlayer = players[state.currentPlayerIndex] ?? players[0] ?? 1;
  const nextPlayer = players[(state.currentPlayerIndex + 1) % players.length];

  const restartGame = () => {
    setDangerTooth(createDangerTooth());
    setUsedTeeth([]);
  };

  const pressTooth = (toothIndex: number) => {
    if (toothIndex === dangerTooth) {
      void triggerWarning(state.vibrationEnabled);
      dispatch({ type: 'finishRound', penaltyPlayer: currentPlayer });
      router.replace('/result');
      return;
    }
    setUsedTeeth((current) => [...current, toothIndex]);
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
          gameName="악어 덥석"
          currentPlayerNumber={currentPlayer}
          nextPlayerNumber={nextPlayer}
          onMenuPress={() => setMenuVisible(true)}
        />

        <HugeTurnDisplay label="현재 차례" playerNumber={currentPlayer} accentColor={colors.mint} />

        <View style={styles.monster}>
          <View style={styles.eyeRow}>
            <View style={styles.eye} />
            <View style={styles.eye} />
          </View>
          <View style={styles.mouth}>
            {Array.from({ length: TOOTH_COUNT }).map((_, index) => {
              const used = usedTeeth.includes(index);
              return (
                <Pressable
                  key={index}
                  accessibilityRole="button"
                  disabled={used}
                  onPress={() => pressTooth(index)}
                  style={({ pressed }) => [styles.tooth, used ? styles.usedTooth : null, pressed && !used ? styles.pressed : null]}
                >
                  <Text style={styles.toothText}>{`이빨 ${index + 1}`}</Text>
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
  monster: {
    flex: 1,
    minHeight: 320,
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: colors.mint,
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
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: spacing.sm,
    borderWidth: 4,
    borderColor: colors.coral,
    borderRadius: radius.lg,
    backgroundColor: colors.background,
    padding: spacing.md,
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
  usedTooth: {
    opacity: 0.35,
  },
  toothText: {
    color: colors.background,
    fontSize: 15,
    fontWeight: '900',
    letterSpacing: 0,
    textAlign: 'center',
  },
  pressed: {
    opacity: 0.78,
  },
});
