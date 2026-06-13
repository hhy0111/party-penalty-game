import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { AdBannerMock } from '@/components/AdBannerMock';
import { PrimaryActionButton } from '@/components/PrimaryActionButton';
import { Screen } from '@/components/Screen';
import { GAMES, type GameId } from '@/data/games';
import { useGameStore } from '@/store/gameStore';
import { colors, spacing } from '@/theme/theme';

export function GameListScreen() {
  const { dispatch } = useGameStore();

  function handleSelectGame(gameId: GameId) {
    dispatch({ type: 'selectGame', gameId, mode: 'manual' });
    router.push('/game-intro');
  }

  return (
    <Screen>
      <View style={styles.content}>
        <Text style={styles.title}>게임 직접 선택</Text>
        <ScrollView contentContainerStyle={styles.list} showsVerticalScrollIndicator={false}>
          {GAMES.map((game) => (
            <PrimaryActionButton
              key={game.id}
              title={game.name}
              subtitle={game.intro.split('\n')[0]}
              variant="ghost"
              onPress={() => handleSelectGame(game.id)}
            />
          ))}
        </ScrollView>
        <AdBannerMock />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
    gap: spacing.md,
  },
  title: {
    color: colors.text,
    fontSize: 28,
    fontWeight: '900',
    letterSpacing: 0,
    textAlign: 'center',
  },
  list: {
    gap: spacing.sm,
    paddingBottom: spacing.md,
  },
});
