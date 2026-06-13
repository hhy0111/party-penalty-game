import { StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { PrimaryActionButton } from '@/components/PrimaryActionButton';
import { Screen } from '@/components/Screen';
import { useGameStore } from '@/store/gameStore';
import { colors, spacing } from '@/theme/theme';

export function AdBreakScreen() {
  const { state, dispatch } = useGameStore();

  function handleContinue() {
    dispatch({ type: 'clearAdFlag' });

    if (state.gameMode === 'manual') {
      router.push('/game-list');
      return;
    }

    router.push(state.gameMode === 'random' ? '/game-intro' : '/game-mode');
  }

  return (
    <Screen>
      <View style={styles.content}>
        <View style={styles.copy}>
          <Text style={styles.title}>10판 달렸습니다!</Text>
          <Text style={styles.subtitle}>게임 흐름 끊기지 않게</Text>
          <Text style={styles.body}>짧은 광고 한 번만 보고 바로 이어갈게요.</Text>
        </View>

        <PrimaryActionButton title="좋아, 보고 계속하기" variant="mint" onPress={handleContinue} style={styles.button} />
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
});
