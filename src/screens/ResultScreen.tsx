import { StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { AdBannerMock } from '@/components/AdBannerMock';
import { PenaltyScoreboard } from '@/components/PenaltyScoreboard';
import { PrimaryActionButton } from '@/components/PrimaryActionButton';
import { Screen } from '@/components/Screen';
import { useGameStore } from '@/store/gameStore';
import { colors, spacing } from '@/theme/theme';

type ResultScreenProps = {
  forcedPenaltyPlayer?: number;
};

export function ResultScreen({ forcedPenaltyPlayer }: ResultScreenProps) {
  const { state } = useGameStore();
  const target = forcedPenaltyPlayer ?? state.lastPenaltyPlayer ?? state.players[0];

  function handleNextRound() {
    if (state.shouldShowAdAfterRound) {
      router.push('/ad-break');
      return;
    }

    router.push(state.currentGame ? '/game-intro' : '/game-mode');
  }

  function handleResetParticipants() {
    router.push('/player-count');
  }

  if (target === undefined) {
    return (
      <Screen>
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
    <Screen>
      <View style={styles.content}>
        <View style={styles.result}>
          <Text style={styles.label}>벌칙 대상</Text>
          <Text style={styles.target}>{`${target}번`}</Text>
        </View>

        <PenaltyScoreboard counts={state.penaltyCounts} />

        <View style={styles.actions}>
          <PrimaryActionButton title="다음 판" variant="mint" onPress={handleNextRound} />
          <PrimaryActionButton title="게임 다시 선택" variant="yellow" onPress={() => router.push('/game-list')} />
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
    flex: 1,
    justifyContent: 'center',
    gap: spacing.sm,
  },
  label: {
    color: colors.mutedText,
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: 0,
    textAlign: 'center',
  },
  target: {
    color: colors.coral,
    fontSize: 76,
    fontWeight: '900',
    letterSpacing: 0,
    lineHeight: 88,
    textAlign: 'center',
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
