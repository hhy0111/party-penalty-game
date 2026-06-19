import { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { PrimaryActionButton } from '@/components/PrimaryActionButton';
import { Screen } from '@/components/Screen';
import { GAMES, type GameId } from '@/data/games';
import { showRewardedAd } from '@/services/adMob';
import { getPostAdDestination } from '@/services/adService';
import { useGameStore } from '@/store/gameStore';
import { colors, spacing } from '@/theme/theme';

function getRandomGameId(currentGame: GameId | null): GameId {
  const candidates = GAMES.filter((game) => game.id !== currentGame);
  const pool = candidates.length > 0 ? candidates : GAMES;
  return pool[Math.floor(Math.random() * pool.length)].id;
}

export function AdBreakScreen() {
  const { state, dispatch } = useGameStore();
  const { next } = useLocalSearchParams<{ next?: string }>();
  const [isLoading, setIsLoading] = useState(false);
  const inFlightRef = useRef(false);
  const isMountedRef = useRef(false);

  useEffect(() => {
    isMountedRef.current = true;

    return () => {
      isMountedRef.current = false;
    };
  }, []);

  function continueAfterAd() {
    if (!isMountedRef.current) {
      return;
    }

    if (next === 'player-count') {
      dispatch({ type: 'clearAdFlag' });
      router.push('/player-count');
      return;
    }

    if (state.gameMode === 'random') {
      dispatch({ type: 'selectGame', gameId: getRandomGameId(state.currentGame), mode: 'random' });
    }

    dispatch({ type: 'clearAdFlag' });

    router.push(getPostAdDestination(state.gameMode));
  }

  function handleContinue() {
    if (inFlightRef.current) {
      return;
    }

    inFlightRef.current = true;
    setIsLoading(true);

    void showRewardedAd().finally(continueAfterAd);
  }

  function handleReselectPlayers() {
    if (isLoading) {
      return;
    }

    dispatch({ type: 'clearAdFlag' });
    router.push('/player-count');
  }

  function handleOpenSettings() {
    if (isLoading) {
      return;
    }

    router.push('/settings');
  }

  return (
    <Screen backgroundVariant="adBreak">
      <View style={styles.content}>
        <View style={styles.copy}>
          <Text style={styles.title}>10판 달렸습니다!</Text>
          <Text style={styles.subtitle}>게임 흐름 끊기지 않게</Text>
          <Text style={styles.body}>짧은 광고 한 번만 보고 바로 이어갈게요.</Text>
        </View>

        <View style={styles.actions}>
          <PrimaryActionButton
            title={isLoading ? '광고 준비 중...' : '좋아, 보고 계속하기'}
            variant="mint"
            onPress={handleContinue}
            disabled={isLoading}
            style={styles.button}
          />
          <PrimaryActionButton
            title="참가자 수 다시 선택"
            variant="ghost"
            onPress={handleReselectPlayers}
            disabled={isLoading}
          />
          <PrimaryActionButton
            title="설정"
            variant="ghost"
            onPress={handleOpenSettings}
            disabled={isLoading}
          />
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
    justifyContent: 'space-between',
    gap: spacing.xl,
  },
  copy: {
    flex: 1,
    justifyContent: 'center',
    gap: spacing.md,
  },
  title: {
    color: colors.text,
    fontSize: 34,
    fontWeight: '900',
    letterSpacing: 0,
    textAlign: 'center',
  },
  subtitle: {
    color: colors.mint,
    fontSize: 24,
    fontWeight: '900',
    letterSpacing: 0,
    textAlign: 'center',
  },
  body: {
    color: colors.mutedText,
    fontSize: 19,
    fontWeight: '700',
    letterSpacing: 0,
    lineHeight: 28,
    textAlign: 'center',
  },
  button: {
    minHeight: 72,
  },
  actions: {
    gap: spacing.sm,
  },
});
