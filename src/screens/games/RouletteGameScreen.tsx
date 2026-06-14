import { useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { GameHeader } from '@/components/GameHeader';
import { GameMenu } from '@/components/GameMenu';
import { ActionHint, ActionHitZone, ActionStage, type ActionFeedback } from '@/components/action/ActionStage';
import { HugeTurnDisplay } from '@/components/HugeTurnDisplay';
import { PrimaryActionButton } from '@/components/PrimaryActionButton';
import { Screen } from '@/components/Screen';
import { useGameStore } from '@/store/gameStore';
import { colors, radius, spacing } from '@/theme/theme';

function getRandomIndex(length: number) {
  return Math.floor(Math.random() * length);
}

const WHEEL_DIAMETER = 240;
const WHEEL_SEGMENT_SIZE = 52;
const WHEEL_OFFSET = 88;

export function RouletteGameScreen() {
  const { state, dispatch } = useGameStore();
  const [menuVisible, setMenuVisible] = useState(false);
  const [feedback, setFeedback] = useState<ActionFeedback>('idle');
  const [selectedPlayer, setSelectedPlayer] = useState<number | null>(null);
  const isSpinningRef = useRef(false);

  const players = state.players;
  const currentPlayer = players[state.currentPlayerIndex] ?? players[0] ?? 1;
  const nextPlayer = players[(state.currentPlayerIndex + 1) % players.length];

  const restartGame = () => {
    setSelectedPlayer(null);
    setFeedback('idle');
    isSpinningRef.current = false;
  };

  const spinWheel = () => {
    if (players.length === 0 || selectedPlayer !== null || isSpinningRef.current) {
      return;
    }
    isSpinningRef.current = true;
    const penaltyPlayer = players[getRandomIndex(players.length)];
    setFeedback('active');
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

        <ActionStage testID="action-stage-roulette" variant="roulette" feedback={feedback} style={styles.visualStage}>
          <ActionHint currentPlayer={currentPlayer}>룰렛 원판을 돌려주세요</ActionHint>
          <View style={styles.wheelWrap}>
            <ActionHitZone
              accessibilityLabel="룰렛 원판"
              disabled={selectedPlayer !== null}
              onPress={spinWheel}
              style={styles.wheelButton}
              testID="roulette-wheel"
            >
              <View style={styles.wheelFace}>
                {players.map((player, index) => {
                  const angle = (index / players.length) * Math.PI * 2 - Math.PI / 2;
                  const isSelected = selectedPlayer === player;
                  const segmentTransform = isSelected
                    ? [
                        { rotate: `${angle}rad` },
                        { translateX: WHEEL_OFFSET },
                        { rotate: `${-angle}rad` },
                        { scale: 1.06 },
                      ]
                    : [
                        { rotate: `${angle}rad` },
                        { translateX: WHEEL_OFFSET },
                        { rotate: `${-angle}rad` },
                      ];
                  return (
                    <View
                      key={player}
                      testID={isSelected ? `roulette-selected-player-${player}` : `roulette-player-${player}`}
                      style={[
                        styles.wheelNumber,
                        index % 2 === 0 ? styles.segmentCoral : styles.segmentMint,
                        isSelected ? styles.selectedSegment : null,
                        { transform: segmentTransform },
                      ]}
                    >
                      <Text style={styles.segmentText}>{`${player}번`}</Text>
                    </View>
                  );
                })}
              </View>
            </ActionHitZone>
            <View testID="roulette-pointer" style={styles.pointer}>
              <Text style={styles.pointerText}>▼</Text>
            </View>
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
  wheelWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  wheelButton: {
    flex: 1,
    minHeight: 280,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 4,
    borderColor: colors.yellow,
    borderRadius: 180,
    backgroundColor: colors.surface,
    padding: spacing.lg,
    position: 'relative',
  },
  wheelFace: {
    width: WHEEL_DIAMETER,
    height: WHEEL_DIAMETER,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 4,
    borderColor: colors.text,
    borderRadius: 999,
    position: 'relative',
  },
  wheelNumber: {
    position: 'absolute',
    width: WHEEL_SEGMENT_SIZE,
    height: WHEEL_SEGMENT_SIZE,
    left: (WHEEL_DIAMETER - WHEEL_SEGMENT_SIZE) / 2,
    top: (WHEEL_DIAMETER - WHEEL_SEGMENT_SIZE) / 2,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.sm,
    borderWidth: 2,
    borderColor: colors.background,
    paddingHorizontal: spacing.xs,
    paddingVertical: 2,
  },
  segmentCoral: {
    backgroundColor: colors.coral,
  },
  segmentMint: {
    backgroundColor: colors.mint,
  },
  selectedSegment: {
    borderColor: colors.yellow,
  },
  segmentText: {
    color: colors.background,
    fontSize: 16,
    fontWeight: '900',
    letterSpacing: 0,
  },
  pointer: {
    position: 'absolute',
    left: '50%',
    top: -12,
    marginLeft: -14,
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 14,
    borderWidth: 2,
    borderColor: colors.text,
    backgroundColor: colors.background,
  },
  pointerText: {
    color: colors.yellow,
    fontSize: 16,
    fontWeight: '900',
    letterSpacing: 0,
    marginBottom: -2,
  },
});
