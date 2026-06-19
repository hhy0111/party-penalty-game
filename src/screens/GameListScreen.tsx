import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { AdBannerMock } from '@/components/AdBannerMock';
import { PrimaryActionButton } from '@/components/PrimaryActionButton';
import { Screen } from '@/components/Screen';
import { GAMES, type GameId } from '@/data/games';
import { useGameStore } from '@/store/gameStore';
import { colors, spacing } from '@/theme/theme';

const GAMES_PER_PAGE = 5;

export function GameListScreen() {
  const { state, dispatch } = useGameStore();
  const [pageIndex, setPageIndex] = useState(0);
  const pageCount = Math.ceil(GAMES.length / GAMES_PER_PAGE);
  const visibleGames = useMemo(
    () => GAMES.slice(pageIndex * GAMES_PER_PAGE, pageIndex * GAMES_PER_PAGE + GAMES_PER_PAGE),
    [pageIndex],
  );
  const canGoPrevious = pageIndex > 0;
  const canGoNext = pageIndex < pageCount - 1;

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
            <View style={styles.fallbackActions}>
              <PrimaryActionButton
                title="광고 보러 가기"
                onPress={() => router.push('/ad-break')}
                style={styles.fallbackButton}
              />
              <PrimaryActionButton
                title="참가자 수 다시 선택"
                variant="ghost"
                onPress={() => {
                  dispatch({ type: 'clearAdFlag' });
                  router.push('/player-count');
                }}
              />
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
        <View style={styles.headerRow}>
          <Pressable
            accessibilityLabel="게임 방식 선택으로 돌아가기"
            accessibilityRole="button"
            onPress={() => router.push('/game-mode')}
            style={({ pressed }) => [styles.backButton, pressed ? styles.pressed : null]}
          >
            <Text style={styles.backIcon}>‹</Text>
            <Text style={styles.backText}>뒤로</Text>
          </Pressable>
          <Text style={styles.title}>게임 직접 선택</Text>
          <View style={styles.headerSpacer} />
        </View>
        <View style={styles.list}>
          {visibleGames.map((game) => (
            <PrimaryActionButton
              key={game.id}
              title={game.name}
              subtitle={game.intro.split('\n')[0]}
              variant="ghost"
              onPress={() => handleSelectGame(game.id)}
              style={styles.gameButton}
            />
          ))}
        </View>
        <View style={styles.pager}>
          <Pressable
            accessibilityLabel="이전 게임 목록"
            accessibilityRole="button"
            accessibilityState={{ disabled: !canGoPrevious }}
            disabled={!canGoPrevious}
            onPress={() => setPageIndex((current) => Math.max(0, current - 1))}
            style={({ pressed }) => [styles.pagerButton, !canGoPrevious ? styles.disabledPagerButton : null, pressed && canGoPrevious ? styles.pressed : null]}
          >
            <Text style={styles.pagerButtonText}>‹ 이전</Text>
          </Pressable>
          <View style={styles.pageBadge}>
            <Text style={styles.pageBadgeText}>{`${pageIndex + 1} / ${pageCount}`}</Text>
          </View>
          <Pressable
            accessibilityLabel="다음 게임 목록"
            accessibilityRole="button"
            accessibilityState={{ disabled: !canGoNext }}
            disabled={!canGoNext}
            onPress={() => setPageIndex((current) => Math.min(pageCount - 1, current + 1))}
            style={({ pressed }) => [styles.pagerButton, !canGoNext ? styles.disabledPagerButton : null, pressed && canGoNext ? styles.pressed : null]}
          >
            <Text style={styles.pagerButtonText}>다음 ›</Text>
          </Pressable>
        </View>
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
  headerRow: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  backButton: {
    minWidth: 76,
    minHeight: 46,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    backgroundColor: colors.surfaceStrong,
    paddingHorizontal: spacing.sm,
    gap: spacing.xs,
  },
  backIcon: {
    color: colors.yellow,
    fontSize: 30,
    fontWeight: '900',
    letterSpacing: 0,
    lineHeight: 32,
  },
  backText: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '900',
    letterSpacing: 0,
  },
  title: {
    flex: 1,
    color: colors.text,
    fontSize: 28,
    fontWeight: '900',
    letterSpacing: 0,
    textAlign: 'center',
  },
  list: {
    gap: spacing.sm,
    flex: 1,
    justifyContent: 'center',
  },
  gameButton: {
    minHeight: 78,
  },
  headerSpacer: {
    width: 76,
  },
  pager: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  pagerButton: {
    flex: 1,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    backgroundColor: colors.surfaceStrong,
  },
  disabledPagerButton: {
    opacity: 0.38,
  },
  pagerButtonText: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '900',
    letterSpacing: 0,
  },
  pageBadge: {
    minWidth: 74,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
    backgroundColor: 'rgba(255,220,94,0.15)',
  },
  pageBadgeText: {
    color: colors.yellow,
    fontSize: 16,
    fontWeight: '900',
    letterSpacing: 0,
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
  fallbackActions: {
    gap: spacing.sm,
  },
  pressed: {
    opacity: 0.78,
  },
});
