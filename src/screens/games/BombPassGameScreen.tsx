import { useRef, useState } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { GameHeader } from '@/components/GameHeader';
import { GameMenu } from '@/components/GameMenu';
import { ActionHint, ActionHitZone, ActionStage, type ActionFeedback } from '@/components/action/ActionStage';
import { PenaltyRevealOverlay } from '@/components/PenaltyRevealOverlay';
import { PrimaryActionButton } from '@/components/PrimaryActionButton';
import { HugeTurnDisplay } from '@/components/HugeTurnDisplay';
import { Screen } from '@/components/Screen';
import { TurnGateOverlay } from '@/components/TurnGateOverlay';
import { releaseGameArtSources } from '@/assets/releaseAssets';
import { usePenaltyReveal } from '@/hooks/usePenaltyReveal';
import { triggerWarning } from '@/services/hapticsService';
import { useGameStore } from '@/store/gameStore';
import { colors, spacing } from '@/theme/theme';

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
  const { cancelPenaltyReveal, finishWithPenaltyReveal, isPenaltyRevealing, penaltyRevealPlayer } = usePenaltyReveal({
    dispatch,
    preRevealDelayMs: 450,
  });
  const players = state.players;
  const currentPlayer = players[state.currentPlayerIndex] ?? players[0] ?? 1;
  const nextPlayer = players[(state.currentPlayerIndex + 1) % players.length];

  const restartGame = () => {
    setRemainingPasses(createPassCount(players.length));
    setFeedback('idle');
    isProcessingPressRef.current = false;
    cancelPenaltyReveal();
  };

  const passBomb = () => {
    if (isPenaltyRevealing) {
      return;
    }
    if (isProcessingPressRef.current) {
      return;
    }

    isProcessingPressRef.current = true;
    const nextRemaining = remainingPasses - 1;
    if (nextRemaining <= 0) {
      setFeedback('danger');
      void triggerWarning(state.vibrationEnabled);
      finishWithPenaltyReveal(currentPlayer);
      return;
    }

    setFeedback(nextRemaining <= 2 ? 'active' : 'safe');
    setRemainingPasses(nextRemaining);
    dispatch({ type: 'advanceTurn' });
    queueMicrotask(() => {
      isProcessingPressRef.current = false;
    });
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
    <Screen backgroundVariant="gameplay">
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
            <View style={styles.bombArtWrap}>
              <Image resizeMode="contain" source={releaseGameArtSources.bomb} style={styles.bombArt} testID="bomb-art" />
              <View style={styles.timerBadge}>
                <Text style={styles.bombText}>{remainingPasses <= 2 ? '빨라짐' : '째깍'}</Text>
                <Text testID="bomb-hidden-timer" style={styles.timerText}>?</Text>
              </View>
              {feedback === 'danger' ? <Text style={styles.boomText}>펑!</Text> : null}
              {remainingPasses <= 2 ? <View testID="bomb-warning-ring" style={styles.warningRing} /> : null}
            </View>
          </ActionHitZone>
        </ActionStage>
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
    minHeight: 280,
  },
  bombButton: {
    flex: 1,
    minHeight: 300,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 0,
    backgroundColor: 'transparent',
    padding: spacing.md,
  },
  warningBomb: {
    backgroundColor: 'rgba(255, 54, 95, 0.16)',
  },
  bombArtWrap: {
    width: '86%',
    maxWidth: 340,
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  bombArt: {
    width: '100%',
    height: '100%',
  },
  timerBadge: {
    position: 'absolute',
    left: '30%',
    top: '38%',
    width: '40%',
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 999,
    gap: spacing.xs,
    backgroundColor: 'rgba(16,19,31,0.68)',
  },
  bombText: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '900',
    letterSpacing: 0,
  },
  timerText: {
    color: colors.yellow,
    fontSize: 58,
    fontWeight: '900',
    letterSpacing: 0,
    lineHeight: 64,
  },
  boomText: {
    position: 'absolute',
    top: '18%',
    color: colors.yellow,
    fontSize: 52,
    fontWeight: '900',
    letterSpacing: 0,
    textAlign: 'center',
  },
  warningRing: {
    position: 'absolute',
    left: '8%',
    top: '8%',
    width: '84%',
    height: '84%',
    borderRadius: 999,
    borderWidth: 8,
    borderColor: colors.danger,
    opacity: 0.68,
  },
});

