import { useRef, useState } from 'react';
import { Animated, Easing, Image, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { GameHeader } from '@/components/GameHeader';
import { GameMenu } from '@/components/GameMenu';
import { ActionHitZone, ActionStage, type ActionFeedback } from '@/components/action/ActionStage';
import { HugeTurnDisplay } from '@/components/HugeTurnDisplay';
import { PenaltyRevealOverlay } from '@/components/PenaltyRevealOverlay';
import { PrimaryActionButton } from '@/components/PrimaryActionButton';
import { Screen } from '@/components/Screen';
import { TurnGateOverlay } from '@/components/TurnGateOverlay';
import { releaseGameArtSources } from '@/assets/releaseAssets';
import { usePenaltyReveal } from '@/hooks/usePenaltyReveal';
import { useGameStore } from '@/store/gameStore';
import { colors, radius, spacing } from '@/theme/theme';

function getRandomIndex(length: number) {
  return Math.floor(Math.random() * length);
}

const WHEEL_DIAMETER = 330;
const WHEEL_SEGMENT_SIZE = 58;
const WHEEL_OFFSET = 116;
const SPIN_DURATION_MS = 2100;

export function RouletteGameScreen() {
  const { state, dispatch } = useGameStore();
  const [menuVisible, setMenuVisible] = useState(false);
  const [feedback, setFeedback] = useState<ActionFeedback>('idle');
  const [selectedPlayer, setSelectedPlayer] = useState<number | null>(null);
  const [isSpinning, setIsSpinning] = useState(false);
  const [spinDegrees, setSpinDegrees] = useState(0);
  const spinProgress = useRef(new Animated.Value(0)).current;
  const isSpinningRef = useRef(false);
  const { cancelPenaltyReveal, finishWithPenaltyReveal, isPenaltyRevealing, penaltyRevealPlayer } = usePenaltyReveal({
    dispatch,
    preRevealDelayMs: 650,
  });

  const players = state.players;
  const currentPlayer = players[state.currentPlayerIndex] ?? players[0] ?? 1;
  const nextPlayer = players[(state.currentPlayerIndex + 1) % players.length];

  const restartGame = () => {
    setSelectedPlayer(null);
    setIsSpinning(false);
    setSpinDegrees(0);
    spinProgress.setValue(0);
    setFeedback('idle');
    isSpinningRef.current = false;
    cancelPenaltyReveal();
  };

  const spinWheel = () => {
    if (players.length === 0 || selectedPlayer !== null || isSpinningRef.current || isPenaltyRevealing) {
      return;
    }
    isSpinningRef.current = true;
    const selectedIndex = getRandomIndex(players.length);
    const penaltyPlayer = players[selectedIndex];
    const sectorAngle = 360 / players.length;
    const finalDegrees = 360 * 6 + (360 - selectedIndex * sectorAngle);
    setFeedback('active');
    setSelectedPlayer(null);
    setIsSpinning(true);
    setSpinDegrees(finalDegrees);
    spinProgress.setValue(0);

    if (process.env.NODE_ENV === 'test') {
      setIsSpinning(false);
      setSelectedPlayer(penaltyPlayer);
      setFeedback('danger');
      finishWithPenaltyReveal(penaltyPlayer);
      return;
    }

    Animated.timing(spinProgress, {
      toValue: 1,
      duration: SPIN_DURATION_MS,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start(() => {
      setIsSpinning(false);
      setSelectedPlayer(penaltyPlayer);
      setFeedback('danger');
      finishWithPenaltyReveal(penaltyPlayer);
    });
  };

  const wheelRotation = spinProgress.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', `${spinDegrees}deg`],
  });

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
    <Screen backgroundVariant="gameplay">
      <View style={styles.container}>
        <GameHeader
          gameName="운명의 룰렛"
          currentPlayerNumber={currentPlayer}
          nextPlayerNumber={nextPlayer}
          onMenuPress={() => setMenuVisible(true)}
        />

        <HugeTurnDisplay label="현재 차례" playerNumber={currentPlayer} accentColor={colors.yellow} />

        <ActionStage testID="action-stage-roulette" variant="roulette" feedback={feedback} style={styles.visualStage}>
          <View style={styles.wheelWrap}>
            <View style={styles.rouletteHint}>
              <Text style={styles.rouletteHintText}>
                {currentPlayer}번, {isSpinning ? '멈출 때까지 지켜봐 주세요' : '원판을 크게 돌려주세요'}
              </Text>
            </View>
            <ActionHitZone
              accessibilityLabel="룰렛 원판"
              disabled={selectedPlayer !== null || isSpinning}
              onPress={spinWheel}
              style={styles.wheelButton}
              testID="roulette-wheel"
            >
              <Animated.View style={[styles.rouletteArtWrap, { transform: [{ rotate: wheelRotation }] }]}>
                <Image resizeMode="contain" source={releaseGameArtSources.roulette} style={styles.rouletteArt} testID="roulette-art" />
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
              </Animated.View>
            </ActionHitZone>
            <View testID="roulette-pointer" style={styles.pointer}>
              <Text style={styles.pointerText}>▼</Text>
            </View>
            {isSpinning ? (
              <View testID="roulette-spin-effect" style={styles.spinEffect}>
                <Text style={styles.spinEffectText}>빙글빙글!</Text>
              </View>
            ) : null}
          </View>
        </ActionStage>
      </View>

      <TurnGateOverlay playerNumber={currentPlayer} nextPlayerNumber={nextPlayer} accentColor={colors.yellow} />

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
    minHeight: 370,
  },
  wheelWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  rouletteHint: {
    position: 'absolute',
    top: 0,
    left: spacing.md,
    zIndex: 8,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: 'rgba(255,220,94,0.5)',
    backgroundColor: 'rgba(16,19,31,0.82)',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  rouletteHintText: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '900',
    letterSpacing: 0,
  },
  wheelButton: {
    flex: 1,
    minHeight: 340,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 0,
    backgroundColor: 'transparent',
    padding: spacing.md,
    position: 'relative',
  },
  rouletteArtWrap: {
    width: WHEEL_DIAMETER,
    height: WHEEL_DIAMETER,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    overflow: 'hidden',
    borderRadius: 999,
    shadowColor: colors.yellow,
    shadowOpacity: 0.26,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 0 },
  },
  rouletteArt: {
    width: '172%',
    height: '172%',
  },
  wheelFace: {
    position: 'absolute',
    width: WHEEL_DIAMETER,
    height: WHEEL_DIAMETER,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 999,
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
    borderColor: 'rgba(16,19,31,0.72)',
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
    top: -8,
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
  spinEffect: {
    position: 'absolute',
    bottom: 4,
    alignSelf: 'center',
    borderRadius: radius.xl,
    borderWidth: 2,
    borderColor: colors.yellow,
    backgroundColor: 'rgba(255,220,94,0.18)',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
  },
  spinEffectText: {
    color: colors.yellow,
    fontSize: 18,
    fontWeight: '900',
    letterSpacing: 0,
  },
});
