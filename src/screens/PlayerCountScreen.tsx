import { StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { AdBannerMock } from '@/components/AdBannerMock';
import { PrimaryActionButton } from '@/components/PrimaryActionButton';
import { Screen } from '@/components/Screen';
import { useGameStore } from '@/store/gameStore';
import { colors, spacing } from '@/theme/theme';

const PLAYER_COUNTS = [2, 3, 4, 5, 6, 7, 8, 9, 10] as const;

export function PlayerCountScreen() {
  const { state, dispatch } = useGameStore();

  function handleSelectCount(count: number) {
    dispatch({ type: 'selectPlayerCount', count });
    router.push('/game-mode');
  }

  if (state.shouldShowAdAfterRound) {
    return (
      <Screen>
        <View style={styles.content}>
          <View style={styles.adGate}>
            <Text style={styles.title}>광고 확인이 필요해요</Text>
            <Text style={styles.body}>10라운드마다 광고를 보고 참가자를 다시 선택할 수 있어요.</Text>
            <View style={styles.adGateActions}>
              <PrimaryActionButton
                title="광고 보러 가기"
                onPress={() => router.push('/ad-break')}
                style={styles.adGateButton}
              />
              <PrimaryActionButton
                title="참가자 수 다시 선택"
                variant="ghost"
                onPress={() => dispatch({ type: 'clearAdFlag' })}
              />
            </View>
          </View>

          <AdBannerMock />
        </View>
      </Screen>
    );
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
  adGate: {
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
  adGateButton: {
    minHeight: 72,
  },
  adGateActions: {
    gap: spacing.sm,
  },
});
