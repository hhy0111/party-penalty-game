import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { GameHeader } from '@/components/GameHeader';
import { GameMenu } from '@/components/GameMenu';
import { GameStage } from '@/components/GameStage';
import { PenaltyRevealOverlay } from '@/components/PenaltyRevealOverlay';
import { PrimaryActionButton } from '@/components/PrimaryActionButton';
import { Screen } from '@/components/Screen';
import { TurnGateOverlay } from '@/components/TurnGateOverlay';
import { usePenaltyReveal } from '@/hooks/usePenaltyReveal';
import { useGameStore } from '@/store/gameStore';
import { colors, radius, spacing } from '@/theme/theme';

const MIN_SIGNAL_DELAY_MS = 1000;
const SIGNAL_DELAY_RANGE_MS = 1500;
const MISSING_PLAYER_TIMEOUT_MS = 3000;

type ReactionStatus = 'waiting' | 'ready' | 'finished';

function getSignalDelay() {
  return MIN_SIGNAL_DELAY_MS + Math.floor(Math.random() * SIGNAL_DELAY_RANGE_MS);
}

function playerLabel(player: number) {
  return `${player}번`;
}

function chunkPlayers(players: readonly number[], columns: number) {
  return Array.from({ length: Math.ceil(players.length / columns) }, (_, rowIndex) =>
    players.slice(rowIndex * columns, rowIndex * columns + columns),
  );
}

function isTurnGateEnabled() {
  return (globalThis as { process?: { env?: { NODE_ENV?: string } } }).process?.env?.NODE_ENV !== 'test';
}

export function ReactionGameScreen() {
  const { state, dispatch } = useGameStore();
  const [menuVisible, setMenuVisible] = useState(false);
  const [status, setStatus] = useState<ReactionStatus>('waiting');
  const [tappedPlayers, setTappedPlayers] = useState<number[]>([]);
  const [roundKey, setRoundKey] = useState(0);
  const [turnGateReady, setTurnGateReady] = useState(!isTurnGateEnabled());
  const signalTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const timeoutTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const finishedRef = useRef(false);
  const tappedPlayersRef = useRef<number[]>([]);
  const { cancelPenaltyReveal, finishWithPenaltyReveal, isPenaltyRevealing, penaltyRevealPlayer } = usePenaltyReveal({ dispatch });
  const players = state.players;
  const currentPlayer = players[state.currentPlayerIndex] ?? players[0] ?? 1;
  const nextPlayer = players[(state.currentPlayerIndex + 1) % players.length];

  const tappedSet = useMemo(() => new Set(tappedPlayers), [tappedPlayers]);

  const clearRoundTimers = useCallback(() => {
    if (signalTimerRef.current) {
      clearTimeout(signalTimerRef.current);
      signalTimerRef.current = null;
    }
    if (timeoutTimerRef.current) {
      clearTimeout(timeoutTimerRef.current);
      timeoutTimerRef.current = null;
    }
  }, []);

  const finishWithPlayer = useCallback(
    (penaltyPlayer: number) => {
      if (finishedRef.current || !players.includes(penaltyPlayer)) {
        return;
      }
      finishedRef.current = true;
      clearRoundTimers();
      setStatus('finished');
      finishWithPenaltyReveal(penaltyPlayer);
    },
    [clearRoundTimers, finishWithPenaltyReveal, players],
  );

  const restartGame = useCallback(() => {
    clearRoundTimers();
    finishedRef.current = false;
    tappedPlayersRef.current = [];
    setStatus('waiting');
    setTappedPlayers([]);
    setRoundKey((current) => current + 1);
    setTurnGateReady(!isTurnGateEnabled());
    cancelPenaltyReveal();
  }, [cancelPenaltyReveal, clearRoundTimers]);

  useEffect(() => {
    if (players.length === 0) {
      clearRoundTimers();
      return undefined;
    }
    if (!turnGateReady) {
      clearRoundTimers();
      return undefined;
    }

    finishedRef.current = false;
    tappedPlayersRef.current = [];
    setStatus('waiting');
    setTappedPlayers([]);

    signalTimerRef.current = setTimeout(() => {
      if (finishedRef.current) {
        return;
      }
      setStatus('ready');
      timeoutTimerRef.current = setTimeout(() => {
        if (finishedRef.current) {
          return;
        }
        const missingPlayer = players.find((player) => !tappedPlayersRef.current.includes(player));
        if (missingPlayer) {
          finishWithPlayer(missingPlayer);
        }
      }, MISSING_PLAYER_TIMEOUT_MS);
    }, getSignalDelay());

    return clearRoundTimers;
  }, [clearRoundTimers, finishWithPlayer, players, roundKey, turnGateReady]);

  const handlePlayerTap = (player: number) => {
    if (isPenaltyRevealing) {
      return;
    }
    if (status === 'waiting') {
      finishWithPlayer(player);
      return;
    }

    const currentTappedPlayers = tappedPlayersRef.current;

    if (status !== 'ready' || currentTappedPlayers.includes(player)) {
      return;
    }

    const nextTappedPlayers = [...currentTappedPlayers, player];
    tappedPlayersRef.current = nextTappedPlayers;
    setTappedPlayers(nextTappedPlayers);

    if (nextTappedPlayers.length === players.length) {
      finishWithPlayer(player);
    }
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

  const statusText = status === 'ready' ? '지금!' : '아직!';
  const statusHint = status === 'ready' ? '자기 번호를 빠르게 터치하세요' : '신호가 바뀔 때까지 기다리세요';
  const buttonColumnCount = players.length === 3 ? 3 : 2;
  const playerRows = chunkPlayers(players, buttonColumnCount);

  return (
    <Screen backgroundVariant="gameplay">
      <View style={styles.container}>
        <GameHeader
          gameName="반응속도 터치"
          currentPlayerNumber={currentPlayer}
          nextPlayerNumber={nextPlayer}
          onMenuPress={() => setMenuVisible(true)}
        />

        <GameStage variant="reaction" active={status === 'ready'} style={styles.visualStage} contentStyle={styles.stageContent}>
          <View style={[styles.statusPanel, status === 'ready' ? styles.readyPanel : null]}>
            <View style={[styles.touchPulse, status === 'ready' ? styles.readyPulse : null]} />
            <Text style={[styles.statusText, status === 'ready' ? styles.readyText : null]}>{statusText}</Text>
            <Text style={styles.statusHint}>{statusHint}</Text>
          </View>
        </GameStage>

        <View style={styles.playerGrid}>
          {playerRows.map((row, rowIndex) => (
            <View key={`reaction-row-${rowIndex}`} style={styles.playerRow}>
              {row.map((player) => {
                const hasTapped = tappedSet.has(player);
                return (
                  <PrimaryActionButton
                    key={player}
                    title={playerLabel(player)}
                    subtitle={hasTapped ? '완료' : status === 'ready' ? '터치' : '대기'}
                    onPress={() => handlePlayerTap(player)}
                    variant={hasTapped ? 'ghost' : status === 'ready' ? 'mint' : 'coral'}
                    disabled={hasTapped || status === 'finished'}
                    style={styles.playerButton}
                  />
                );
              })}
              {Array.from({ length: buttonColumnCount - row.length }).map((_, spacerIndex) => (
                <View key={`reaction-spacer-${rowIndex}-${spacerIndex}`} style={styles.playerButtonSpacer} />
              ))}
            </View>
          ))}
        </View>
      </View>

      <TurnGateOverlay
        playerNumber={currentPlayer}
        nextPlayerNumber={nextPlayer}
        title="이번 판 시작"
        accentColor={colors.mint}
        turnKey={roundKey}
        onDismiss={() => setTurnGateReady(true)}
      />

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
    minHeight: 190,
  },
  stageContent: {
    minHeight: 190,
  },
  statusPanel: {
    minHeight: 190,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.border,
    borderRadius: radius.lg,
    backgroundColor: 'rgba(24,28,42,0.72)',
    padding: spacing.lg,
    gap: spacing.sm,
  },
  touchPulse: {
    width: 76,
    height: 76,
    borderWidth: 8,
    borderColor: colors.coral,
    borderRadius: 38,
    backgroundColor: colors.background,
  },
  readyPulse: {
    borderColor: colors.mint,
    backgroundColor: 'rgba(24,28,42,0.78)',
    transform: [{ scale: 1.08 }],
  },
  readyPanel: {
    borderColor: colors.mint,
    backgroundColor: 'rgba(33,38,58,0.82)',
  },
  statusText: {
    color: colors.coral,
    fontSize: 66,
    fontWeight: '900',
    letterSpacing: 0,
    lineHeight: 76,
    textAlign: 'center',
  },
  readyText: {
    color: colors.mint,
  },
  statusHint: {
    color: colors.mutedText,
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: 0,
    lineHeight: 24,
    textAlign: 'center',
  },
  playerGrid: {
    gap: spacing.sm,
  },
  playerRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  playerButton: {
    flex: 1,
    minHeight: 86,
  },
  playerButtonSpacer: {
    flex: 1,
    minHeight: 86,
  },
});
