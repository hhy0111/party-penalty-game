import { Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { PrimaryActionButton } from '@/components/PrimaryActionButton';
import { Screen } from '@/components/Screen';
import { GAMES } from '@/data/games';
import { useGameStore } from '@/store/gameStore';
import { colors, spacing } from '@/theme/theme';

export function GameIntroScreen() {
  const { state } = useGameStore();
  const currentGame = GAMES.find((game) => game.id === state.currentGame);

  if (!currentGame) {
    return (
      <Screen backgroundVariant="intro">
        <View style={styles.fallback}>
          <Text style={styles.title}>선택된 게임이 없습니다.</Text>
          <Text style={styles.body}>먼저 게임 방식을 선택해주세요.</Text>
          <PrimaryActionButton title="게임 선택으로 돌아가기" onPress={() => router.replace('/game-mode')} />
        </View>
      </Screen>
    );
  }

  if (state.players.length === 0 || !state.selectedPlayerCount) {
    return (
      <Screen backgroundVariant="intro">
        <View style={styles.fallback}>
          <Text style={styles.title}>참가자를 먼저 선택해주세요.</Text>
          <Text style={styles.body}>게임 시작 전에 인원을 선택해야 합니다.</Text>
          <PrimaryActionButton title="참가자 선택하기" onPress={() => router.push('/player-count')} />
        </View>
      </Screen>
    );
  }

  if (state.shouldShowAdAfterRound) {
    return (
      <Screen backgroundVariant="intro">
        <View style={styles.fallback}>
          <Text style={styles.title}>광고 확인이 필요해요</Text>
          <Text style={styles.body}>10판마다 짧은 광고를 보고 계속할 수 있어요.</Text>
          <PrimaryActionButton title="광고 보고 계속하기" variant="mint" onPress={() => router.push('/ad-break')} />
        </View>
      </Screen>
    );
  }

  return (
    <Screen withPadding={false} backgroundVariant="intro">
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${currentGame.name} 시작하기`}
        accessibilityHint="선택한 게임 화면으로 이동합니다."
        style={styles.pressable}
        onPress={() => router.push(currentGame.route)}
      >
        <View style={styles.intro}>
          <Text style={styles.title}>{currentGame.name}</Text>
          <Text style={styles.body}>{currentGame.intro}</Text>
        </View>
      </Pressable>
    </Screen>
  );
}

const styles = StyleSheet.create({
  pressable: {
    flex: 1,
    justifyContent: 'center',
    padding: spacing.lg,
  },
  intro: {
    gap: spacing.lg,
  },
  fallback: {
    flex: 1,
    justifyContent: 'center',
    gap: spacing.lg,
  },
  title: {
    color: colors.text,
    fontSize: 30,
    fontWeight: '900',
    letterSpacing: 0,
    lineHeight: 38,
    textAlign: 'center',
  },
  body: {
    color: colors.mutedText,
    fontSize: 19,
    fontWeight: '700',
    letterSpacing: 0,
    lineHeight: 29,
    textAlign: 'center',
  },
});
