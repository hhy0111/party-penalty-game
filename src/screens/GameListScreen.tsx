import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { AdBannerMock } from '@/components/AdBannerMock';
import { PrimaryActionButton } from '@/components/PrimaryActionButton';
import { Screen } from '@/components/Screen';
import { GAMES, type GameId } from '@/data/games';
import { useGameStore } from '@/store/gameStore';
import { colors, spacing } from '@/theme/theme';

export function GameListScreen() {
  const { state, dispatch } = useGameStore();

  function handleSelectGame(gameId: GameId) {
    dispatch({ type: 'selectGame', gameId, mode: 'manual' });
    router.push('/game-intro');
  }

  if (state.shouldShowAdAfterRound) {
    return (
      <Screen>
        <View style={styles.content}>
          <View style={styles.fallback}>
            <Text style={styles.title}>광고 확인이 필요해요</Text>
            <Text style={styles.body}>10라운드마다 광고를 본 뒤 게임을 다시 선택할 수 있어요.</Text>
            <PrimaryActionButton
              title="광고 보러 가기"
              onPress={() => router.push('/ad-break')}
              style={styles.fallbackButton}
            />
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
          <View style={styles.fallback}>
            <Text style={styles.title}>참가자 수를 먼저 선택해주세요.</Text>
            <Text style={styles.body}>게임을 고르기 전에 참가자 수가 필요합니다.</Text>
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
  fallback: {
    flex: 1,
    justifyContent: 'center',
    gap: spacing.lg,
  },
  body: {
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
