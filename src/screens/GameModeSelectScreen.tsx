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
  const { dispatch } = useGameStore();

  function handleRandomMode() {
    const game = getRandomGame();
    dispatch({ type: 'selectGame', gameId: game.id, mode: 'random' });
    router.push('/game-intro');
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
  actions: {
    gap: spacing.md,
  },
});
