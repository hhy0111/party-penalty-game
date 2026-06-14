import { useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { GameHeader } from '@/components/GameHeader';
import { GameMenu } from '@/components/GameMenu';
import { HugeTurnDisplay } from '@/components/HugeTurnDisplay';
import { ActionHint, ActionHitZone, ActionStage, type ActionFeedback } from '@/components/action/ActionStage';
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
  const [feedback, setFeedback] = useState<ActionFeedback>('idle');
  const [dangerRevealed, setDangerRevealed] = useState(false);
  const isProcessingPressRef = useRef(false);
  const players = state.players;
  const currentPlayer = players[state.currentPlayerIndex] ?? players[0] ?? 1;
  const nextPlayer = players[(state.currentPlayerIndex + 1) % players.length];

  const restartGame = () => {
    setDangerSlot(createDangerSlot());
    setUsedSlots([]);
    setFeedback('idle');
    setDangerRevealed(false);
  };

  const pressSlot = (slotIndex: number) => {
    if (isProcessingPressRef.current) {
      return;
    }
    if (dangerRevealed) {
      return;
    }
    if (usedSlots.includes(slotIndex)) {
      return;
    }
    isProcessingPressRef.current = true;

    setUsedSlots((current) => [...current, slotIndex]);

    try {
      if (slotIndex === dangerSlot) {
        setFeedback('danger');
        setDangerRevealed(true);
        void triggerWarning(state.vibrationEnabled);
        dispatch({ type: 'finishRound', penaltyPlayer: currentPlayer });
        router.replace('/result');
        return;
      }
      setFeedback('safe');
      dispatch({ type: 'advanceTurn' });
    } finally {
      queueMicrotask(() => {
        isProcessingPressRef.current = false;
      });
    }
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

        <ActionStage testID="action-stage-barrel" variant="barrel" feedback={feedback} style={styles.visualStage}>
          <ActionHint currentPlayer={currentPlayer}>통의 홈을 하나 골라주세요</ActionHint>

          <View testID="barrel-body" style={styles.barrelToy}>
            <View style={styles.slotGrid}>
              {Array.from({ length: SLOT_COUNT }).map((_, index) => {
                const used = usedSlots.includes(index);
                return (
                  <ActionHitZone
                    key={index}
                    testID={`barrel-slot-${index + 1}`}
                    accessibilityLabel={`barrel slot ${index + 1}`}
                    onPress={() => pressSlot(index)}
                    disabled={used || dangerRevealed}
                    style={styles.slot}
                  >
                    {used ? <View testID={`barrel-knife-${index + 1}`} style={styles.knife} /> : null}
                  </ActionHitZone>
                );
              })}
            </View>
            {dangerRevealed ? <View testID="barrel-monster-pop" style={styles.monsterPop} /> : null}
          </View>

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
    minHeight: 320,
  },
  barrelToy: {
    flex: 1,
    minHeight: 280,
    alignItems: 'center',
    borderWidth: 4,
    borderColor: colors.coral,
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
    padding: spacing.lg,
    marginTop: spacing.md,
    gap: spacing.md,
  },
  slotGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    columnGap: spacing.md,
    rowGap: spacing.md,
  },
  slot: {
    width: 58,
    aspectRatio: 1,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.border,
    backgroundColor: colors.background,
  },
  knife: {
    width: 6,
    height: 34,
    borderRadius: 999,
    backgroundColor: colors.coral,
    transform: [{ rotate: '-24deg' }],
  },
  monsterPop: {
    position: 'absolute',
    width: '58%',
    height: '58%',
    borderRadius: 999,
    borderWidth: 2,
    borderColor: colors.danger,
    backgroundColor: 'rgba(255,54,95,0.18)',
    opacity: 0.35,
  },
});
