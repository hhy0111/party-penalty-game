import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { GameHeader } from '@/components/GameHeader';
import { GameMenu } from '@/components/GameMenu';
import { HugeTurnDisplay } from '@/components/HugeTurnDisplay';
import { PrimaryActionButton } from '@/components/PrimaryActionButton';
import { Screen } from '@/components/Screen';
import { MISSION_CARDS, type MissionCard } from '@/data/missionCards';
import { pickRandomPlayer, resolveMissionTarget } from '@/services/gameEngine';
import { useGameStore } from '@/store/gameStore';
import { colors, radius, spacing } from '@/theme/theme';

function getRandomIndex(length: number) {
  return Math.floor(Math.random() * length);
}

function playerLabel(player: number) {
  return `${player}번`;
}

export function MissionCardGameScreen() {
  const { state, dispatch } = useGameStore();
  const [menuVisible, setMenuVisible] = useState(false);
  const [card, setCard] = useState<MissionCard | null>(null);
  const [selectionMode, setSelectionMode] = useState<'pick' | 'rockPaperScissors' | null>(null);
  const players = state.players;
  const currentPlayer = players[state.currentPlayerIndex] ?? players[0] ?? 1;
  const nextPlayer = players[(state.currentPlayerIndex + 1) % players.length];

  const finishWithPlayer = (penaltyPlayer: number) => {
    if (!players.includes(penaltyPlayer)) {
      return;
    }
    dispatch({ type: 'finishRound', penaltyPlayer });
    router.replace('/result');
  };

  const drawCard = () => {
    const nextCard = MISSION_CARDS[getRandomIndex(MISSION_CARDS.length)];
    setCard(nextCard);
    setSelectionMode(null);

    if (nextCard.action === 'current' || nextCard.action === 'left' || nextCard.action === 'right') {
      finishWithPlayer(resolveMissionTarget(nextCard, state.currentPlayerIndex, players));
      return;
    }

    if (nextCard.action === 'exempt') {
      const others = players.filter((player) => player !== currentPlayer);
      finishWithPlayer(others.length > 0 ? pickRandomPlayer(others) : currentPlayer);
      return;
    }

    if (nextCard.action === 'pick' || nextCard.action === 'rockPaperScissors') {
      setSelectionMode(nextCard.action);
      return;
    }

    if (nextCard.action === 'redraw') {
      return;
    }
  };

  const restartGame = () => {
    setCard(null);
    setSelectionMode(null);
  };

  if (players.length === 0) {
    return (
      <Screen>
        <View style={styles.emptyState}>
          <Text style={styles.title}>참가자를 먼저 선택해 주세요</Text>
          <PrimaryActionButton title="참가자 선택하기" onPress={() => router.push('/player-count')} />
        </View>
      </Screen>
    );
  }

  return (
    <Screen>
      <View style={styles.container}>
        <GameHeader
          gameName="랜덤 미션 카드"
          currentPlayerNumber={currentPlayer}
          nextPlayerNumber={nextPlayer}
          onMenuPress={() => setMenuVisible(true)}
        />

        <HugeTurnDisplay label="현재 차례" playerNumber={currentPlayer} accentColor={colors.yellow} />

        <Pressable accessibilityRole="button" onPress={drawCard} style={({ pressed }) => [styles.card, pressed ? styles.pressed : null]}>
          <Text style={styles.cardEyebrow}>{card ? '미션 카드' : '카드 뒷면'}</Text>
          <Text style={styles.cardTitle}>{card ? getCardTitle(card.action) : '?'}</Text>
          <Text style={styles.cardDescription}>{card ? getCardDescription(card.action) : '눌러서 카드를 뽑으세요'}</Text>
        </Pressable>

        {selectionMode ? (
          <View style={styles.playerGrid}>
            <Text style={styles.sectionTitle}>{selectionMode === 'pick' ? '대상 선택' : '진 사람 선택'}</Text>
            {players.map((player) => (
              <PrimaryActionButton
                key={player}
                title={playerLabel(player)}
                onPress={() => finishWithPlayer(player)}
                variant="ghost"
                style={styles.playerButton}
              />
            ))}
          </View>
        ) : null}

        <PrimaryActionButton title="카드 뽑기" onPress={drawCard} variant="yellow" />
      </View>

      <GameMenu
        visible={menuVisible}
        onClose={() => setMenuVisible(false)}
        onReselectPlayers={() => router.push('/player-count')}
        onReselectGame={() => router.push('/game-list')}
        onShowIntro={() => router.push('/game-intro')}
        onRestartGame={restartGame}
        onGoMain={() => router.push('/')}
      />
    </Screen>
  );
}

function getCardTitle(action: MissionCard['action']) {
  const titles: Record<MissionCard['action'], string> = {
    current: '현재 차례',
    left: '왼쪽 참가자',
    right: '오른쪽 참가자',
    pick: '직접 지목',
    exempt: '이번엔 면제',
    redraw: '다시 뽑기',
    rockPaperScissors: '가위바위보',
  };
  return titles[action];
}

function getCardDescription(action: MissionCard['action']) {
  const descriptions: Record<MissionCard['action'], string> = {
    current: '현재 참가자가 대상입니다',
    left: '왼쪽 참가자가 대상입니다',
    right: '오른쪽 참가자가 대상입니다',
    pick: '현재 참가자가 한 명을 고릅니다',
    exempt: '현재 참가자를 제외하고 정합니다',
    redraw: '한 번 더 뽑으세요',
    rockPaperScissors: '진 참가자를 선택하세요',
  };
  return descriptions[action];
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    gap: spacing.lg,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    gap: spacing.lg,
  },
  title: {
    color: colors.text,
    fontSize: 24,
    fontWeight: '900',
    letterSpacing: 0,
    textAlign: 'center',
  },
  card: {
    flex: 1,
    minHeight: 240,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: colors.yellow,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    padding: spacing.lg,
    gap: spacing.sm,
  },
  cardEyebrow: {
    color: colors.yellow,
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: 0,
  },
  cardTitle: {
    color: colors.text,
    fontSize: 34,
    fontWeight: '900',
    letterSpacing: 0,
    textAlign: 'center',
  },
  cardDescription: {
    color: colors.mutedText,
    fontSize: 17,
    fontWeight: '700',
    letterSpacing: 0,
    lineHeight: 24,
    textAlign: 'center',
  },
  playerGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  sectionTitle: {
    width: '100%',
    color: colors.text,
    fontSize: 18,
    fontWeight: '900',
    letterSpacing: 0,
  },
  playerButton: {
    minWidth: 96,
    flexGrow: 1,
  },
  pressed: {
    opacity: 0.82,
  },
});
