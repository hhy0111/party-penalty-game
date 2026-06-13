import { StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { AdBannerMock } from '@/components/AdBannerMock';
import { PrimaryActionButton } from '@/components/PrimaryActionButton';
import { Screen } from '@/components/Screen';
import { useGameStore } from '@/store/gameStore';
import { colors, spacing } from '@/theme/theme';

const PLAYER_COUNTS = [2, 3, 4, 5, 6, 7, 8, 9, 10] as const;

export function PlayerCountScreen() {
  const { dispatch } = useGameStore();

  function handleSelectCount(count: number) {
    dispatch({ type: 'selectPlayerCount', count });
    router.push('/game-mode');
  }

  return (
    <Screen>
      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.title}>몇 명이서 할까요?</Text>
          <Text style={styles.footer}>선택한 순서대로 1번, 2번, 3번 참가자가 됩니다.</Text>
        </View>

        <View style={styles.grid}>
          {PLAYER_COUNTS.map((count) => (
            <View key={count} style={styles.gridItem}>
              <PrimaryActionButton title={`${count}명`} variant="ghost" onPress={() => handleSelectCount(count)} />
            </View>
          ))}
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
  header: {
    gap: spacing.sm,
  },
  title: {
    color: colors.text,
    fontSize: 30,
    fontWeight: '900',
    letterSpacing: 0,
    textAlign: 'center',
  },
  footer: {
    color: colors.mutedText,
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0,
    lineHeight: 23,
    textAlign: 'center',
  },
  grid: {
    flex: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignContent: 'center',
    gap: spacing.sm,
  },
  gridItem: {
    minWidth: '30%',
    flexGrow: 1,
  },
});
