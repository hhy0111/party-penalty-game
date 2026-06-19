import { StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { AdBannerMock } from '@/components/AdBannerMock';
import { PrimaryActionButton } from '@/components/PrimaryActionButton';
import { Screen } from '@/components/Screen';
import { GAMES } from '@/data/games';
import { useGameStore } from '@/store/gameStore';
import { colors, spacing } from '@/theme/theme';

function getRandomGame() {
  return GAMES[Math.floor(Math.random() * GAMES.length)];
}

export function GameModeSelectScreen() {
  const { state, dispatch } = useGameStore();

  function handleRandomMode() {
    const game = getRandomGame();
    dispatch({ type: 'selectGame', gameId: game.id, mode: 'random' });
    router.push('/game-intro');
  }

  if (state.shouldShowAdAfterRound) {
    return (
      <Screen>
        <View style={styles.content}>
          <View style={styles.main}>
            <Text style={styles.title}>광고 확인이 필요해요</Text>
            <Text style={styles.body}>10라운드마다 광고를 본 뒤 계속할 수 있어요.</Text>
            <View style={styles.actions}>
              <PrimaryActionButton title="광고 보러 가기" onPress={() => router.push('/ad-break')} />
              <PrimaryActionButton
                title="참가자 수 다시 선택"
                variant="ghost"
                onPress={() => {
                  dispatch({ type: 'clearAdFlag' });
                  router.push('/player-count');
                }}
              />
              <PrimaryActionButton title="설정" variant="ghost" onPress={() => router.push('/settings')} />
            </View>
          </View>

          <AdBannerMock />
        </View>
      </Screen>
    );
  }

  if (state.players.length === 0) {
    return (
      <Screen>
        <View style={styles.content}>
          <View style={styles.main}>
            <Text style={styles.title}>참가자 수를 먼저 선택해주세요.</Text>
            <Text style={styles.body}>번호로만 진행하려면 참가자 수가 필요합니다.</Text>
            <PrimaryActionButton
              title="참가자 수 선택하기"
              onPress={() => router.push('/player-count')}
              style={styles.fallbackButton}
            />
          </View>

          <AdBannerMock />
        </View>
      </Screen>
    );
  }

  return (
    <Screen>
      <View style={styles.content}>
        <View style={styles.main}>
          <Text style={styles.title}>게임을 어떻게 할까요?</Text>
          <View style={styles.actions}>
            <PrimaryActionButton
              title="랜덤 게임 선택"
              subtitle="앱이 매 판 게임을 골라줘요."
              variant="mint"
              onPress={handleRandomMode}
            />
            <PrimaryActionButton
              title="게임 직접 선택"
              subtitle="하고 싶은 게임을 직접 고를 수 있어요."
              variant="yellow"
              onPress={() => router.push('/game-list')}
            />
            <PrimaryActionButton title="설정" variant="ghost" onPress={() => router.push('/settings')} />
          </View>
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
  main: {
    flex: 1,
    justifyContent: 'center',
    gap: spacing.xl,
  },
  title: {
    color: colors.text,
    fontSize: 30,
    fontWeight: '900',
    letterSpacing: 0,
    textAlign: 'center',
  },
  body: {
    color: colors.mutedText,
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: 0,
    lineHeight: 27,
    textAlign: 'center',
  },
  actions: {
    gap: spacing.md,
  },
  fallbackButton: {
    minHeight: 72,
  },
});
