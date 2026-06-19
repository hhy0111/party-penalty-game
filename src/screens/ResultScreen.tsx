import { Image, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { releaseEffectSources } from '@/assets/releaseAssets';
import { AdBannerMock } from '@/components/AdBannerMock';
import { PenaltyScoreboard } from '@/components/PenaltyScoreboard';
import { PrimaryActionButton } from '@/components/PrimaryActionButton';
import { Screen } from '@/components/Screen';
import { GAMES, type GameId } from '@/data/games';
import { useGameStore } from '@/store/gameStore';
import { colors, radius, spacing } from '@/theme/theme';

function getRandomGameId(currentGame: GameId | null): GameId {
  const candidates = GAMES.filter((game) => game.id !== currentGame);
  const pool = candidates.length > 0 ? candidates : GAMES;
  return pool[Math.floor(Math.random() * pool.length)].id;
}

export function ResultScreen() {
  const { state, dispatch } = useGameStore();
  const target = state.lastPenaltyPlayer;

  function handleNextRound() {
    if (state.shouldShowAdAfterRound) {
      router.push('/ad-break');
      return;
    }

    if (state.gameMode === 'random') {
      dispatch({ type: 'selectGame', gameId: getRandomGameId(state.currentGame), mode: 'random' });
      router.push('/game-intro');
      return;
    }

    if (state.gameMode === 'manual') {
      router.push(state.currentGame ? '/game-intro' : '/game-list');
      return;
    }

    router.push(state.currentGame ? '/game-list' : '/game-mode');
  }

  function handleResetParticipants() {
    if (state.shouldShowAdAfterRound) {
      router.push({ pathname: '/ad-break', params: { next: 'player-count' } });
      return;
    }

    router.push('/player-count');
  }

  function handleReselectGame() {
    router.push(state.shouldShowAdAfterRound ? '/ad-break' : '/game-list');
  }

  if (target == null) {
    return (
      <Screen backgroundVariant="result">
        <View style={styles.content}>
          <View style={styles.result}>
            <Text style={styles.fallbackTitle}>결과를 표시할 참가자가 없습니다.</Text>
            <Text style={styles.fallbackBody}>참가자 수를 선택한 뒤 게임을 진행해주세요.</Text>
          </View>

          <PrimaryActionButton
            title="참가자 수 선택하기"
            onPress={() => router.push('/player-count')}
            style={styles.fallbackButton}
          />

          <AdBannerMock />
        </View>
      </Screen>
    );
  }

  return (
    <Screen backgroundVariant="result">
      <View style={styles.content}>
        <View testID="result-showcase" style={styles.result}>
          <View style={styles.spotlight} />
          <Image resizeMode="contain" source={releaseEffectSources.resultBurst} style={styles.resultBurst} testID="result-burst-art" />
          <View style={styles.resultRingOuter} />
          <View style={styles.resultRingInner} />
          <View testID="result-target-card" style={styles.targetCard}>
            <Text style={styles.caughtLabel}>걸렸어요!</Text>
            <Text style={styles.label}>{`${state.penaltyLabel} 대상`}</Text>
            <Text style={styles.target}>{`${target}번`}</Text>
            <Text style={styles.subLabel}>이번 판 주인공</Text>
          </View>
          <View style={styles.confettiA} />
          <View style={styles.confettiB} />
          <View style={styles.confettiC} />
        </View>

        <PenaltyScoreboard counts={state.penaltyCounts} />

        <View style={styles.actions}>
          <PrimaryActionButton title="다음 판" variant="mint" onPress={handleNextRound} />
          <PrimaryActionButton title="게임 다시 선택" variant="yellow" onPress={handleReselectGame} />
          <PrimaryActionButton title="참가자 수 다시 선택" variant="ghost" onPress={handleResetParticipants} />
        </View>

        <AdBannerMock />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
    gap: spacing.lg,
  },
  result: {
    minHeight: 330,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
    overflow: 'hidden',
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: 'rgba(255,220,94,0.28)',
    backgroundColor: 'rgba(16,19,31,0.48)',
  },
  spotlight: {
    position: 'absolute',
    top: -120,
    width: 260,
    height: 430,
    backgroundColor: 'rgba(255,255,255,0.16)',
    transform: [{ rotate: '12deg' }],
  },
  resultBurst: {
    position: 'absolute',
    width: 330,
    height: 330,
    opacity: 0.92,
  },
  resultRingOuter: {
    position: 'absolute',
    width: 270,
    height: 270,
    borderRadius: 999,
    borderWidth: 4,
    borderColor: 'rgba(255,77,109,0.72)',
  },
  resultRingInner: {
    position: 'absolute',
    width: 190,
    height: 190,
    borderRadius: 999,
    borderWidth: 3,
    borderColor: 'rgba(255,220,94,0.86)',
  },
  targetCard: {
    minWidth: 220,
    alignItems: 'center',
    gap: spacing.xs,
    borderRadius: radius.xl,
    borderWidth: 3,
    borderColor: colors.yellow,
    backgroundColor: 'rgba(24,28,42,0.88)',
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.lg,
    shadowColor: colors.coral,
    shadowOpacity: 0.32,
    shadowRadius: 22,
    shadowOffset: { width: 0, height: 0 },
  },
  caughtLabel: {
    color: colors.coral,
    fontSize: 28,
    fontWeight: '900',
    letterSpacing: 0,
    textAlign: 'center',
  },
  label: {
    color: colors.text,
    fontSize: 20,
    fontWeight: '900',
    letterSpacing: 0,
    textAlign: 'center',
  },
  target: {
    color: colors.yellow,
    fontSize: 86,
    fontWeight: '900',
    letterSpacing: 0,
    lineHeight: 96,
    textAlign: 'center',
  },
  subLabel: {
    color: colors.mutedText,
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: 0,
    textAlign: 'center',
  },
  confettiA: {
    position: 'absolute',
    left: '16%',
    top: '20%',
    width: 22,
    height: 44,
    borderRadius: 8,
    backgroundColor: colors.mint,
    transform: [{ rotate: '48deg' }],
  },
  confettiB: {
    position: 'absolute',
    right: '18%',
    top: '15%',
    width: 18,
    height: 38,
    borderRadius: 8,
    backgroundColor: colors.yellow,
    transform: [{ rotate: '-25deg' }],
  },
  confettiC: {
    position: 'absolute',
    right: '10%',
    bottom: '22%',
    width: 20,
    height: 40,
    borderRadius: 8,
    backgroundColor: colors.coral,
    transform: [{ rotate: '35deg' }],
  },
  actions: {
    gap: spacing.sm,
  },
  fallbackTitle: {
    color: colors.text,
    fontSize: 28,
    fontWeight: '900',
    letterSpacing: 0,
    lineHeight: 36,
    textAlign: 'center',
  },
  fallbackBody: {
    color: colors.mutedText,
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: 0,
    lineHeight: 27,
    textAlign: 'center',
  },
  fallbackButton: {
    minHeight: 72,
  },
});
