import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { GameHeader } from '@/components/GameHeader';
import { GameMenu } from '@/components/GameMenu';
import { HugeTurnDisplay } from '@/components/HugeTurnDisplay';
import { PrimaryActionButton } from '@/components/PrimaryActionButton';
import { Screen } from '@/components/Screen';
import { KING_COMMANDS, type KingCommand } from '@/data/kingCommands';
import { getNextPlayerNumber, getPreviousPlayerNumber, pickRandomPlayer } from '@/services/gameEngine';
import { useGameStore } from '@/store/gameStore';
import { colors, radius, spacing } from '@/theme/theme';

function getRandomIndex(length: number) {
  return Math.floor(Math.random() * length);
}

function playerLabel(player: number) {
  return `${player}번`;
}

export function KingGameScreen() {
  const { state, dispatch } = useGameStore();
  const [menuVisible, setMenuVisible] = useState(false);
  const [king, setKing] = useState<number | null>(null);
  const [commands, setCommands] = useState<KingCommand[]>([]);
  const [selectionAction, setSelectionAction] = useState<'pick' | 'duelLoser' | null>(null);
  const players = state.players;
  const currentPlayer = king ?? players[state.currentPlayerIndex] ?? players[0] ?? 1;
  const nextPlayer = players[(state.currentPlayerIndex + 1) % players.length];

  const finishWithPlayer = (penaltyPlayer: number) => {
    if (!players.includes(penaltyPlayer)) {
      return;
    }
    dispatch({ type: 'finishRound', penaltyPlayer });
    router.replace('/result');
  };

  const startDraw = () => {
    const drawnKing = players[getRandomIndex(players.length)];
    const commandStartIndex = getRandomIndex(KING_COMMANDS.length);
    setKing(drawnKing);
    setSelectionAction(null);
    setCommands(Array.from({ length: 3 }, (_, index) => KING_COMMANDS[(commandStartIndex + index) % KING_COMMANDS.length]));
  };

  const resolveCommand = (command: KingCommand) => {
    if (king === null) {
      return;
    }
    if (command.action === 'left') {
      finishWithPlayer(getPreviousPlayerNumber(king, players));
      return;
    }
    if (command.action === 'right') {
      finishWithPlayer(getNextPlayerNumber(king, players));
      return;
    }
    if (command.action === 'randomExceptKing') {
      const candidates = players.filter((player) => player !== king);
      finishWithPlayer(candidates.length > 0 ? pickRandomPlayer(candidates) : king);
      return;
    }
    setSelectionAction(command.action);
  };

  const restartGame = () => {
    setKing(null);
    setCommands([]);
    setSelectionAction(null);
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
          gameName="왕 뽑기"
          currentPlayerNumber={currentPlayer}
          nextPlayerNumber={nextPlayer}
          onMenuPress={() => setMenuVisible(true)}
        />

        <HugeTurnDisplay label={king === null ? '대기 중' : '왕'} playerNumber={currentPlayer} accentColor={colors.yellow} />

        {king !== null ? (
          <View style={styles.commandList}>
            {commands.map((command) => (
              <Pressable
                key={command.id}
                accessibilityRole="button"
                onPress={() => resolveCommand(command)}
                style={({ pressed }) => [styles.commandCard, pressed ? styles.pressed : null]}
              >
                <Text style={styles.commandTitle}>{getCommandTitle(command.action)}</Text>
                <Text style={styles.commandDescription}>{getCommandDescription(command.action)}</Text>
              </Pressable>
            ))}
          </View>
        ) : null}

        {selectionAction ? (
          <View style={styles.playerGrid}>
            <Text style={styles.sectionTitle}>{selectionAction === 'pick' ? '왕이 고르기' : '진 사람 선택'}</Text>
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

        <PrimaryActionButton title="왕 뽑기 시작" onPress={startDraw} variant="yellow" />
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

function getCommandTitle(action: KingCommand['action']) {
  const titles: Record<KingCommand['action'], string> = {
    pick: '한 명 지목',
    left: '왼쪽 참가자',
    right: '오른쪽 참가자',
    randomExceptKing: '왕 제외 랜덤',
    duelLoser: '대결 패자',
  };
  return titles[action];
}

function getCommandDescription(action: KingCommand['action']) {
  const descriptions: Record<KingCommand['action'], string> = {
    pick: '왕이 대상 한 명을 고릅니다',
    left: '왕의 왼쪽 참가자가 대상입니다',
    right: '왕의 오른쪽 참가자가 대상입니다',
    randomExceptKing: '왕을 제외하고 무작위로 정합니다',
    duelLoser: '대결에서 진 참가자를 고릅니다',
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
  commandList: {
    gap: spacing.sm,
  },
  commandCard: {
    minHeight: 86,
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.border,
    borderRadius: radius.sm,
    backgroundColor: colors.surface,
    padding: spacing.md,
    gap: spacing.xs,
  },
  commandTitle: {
    color: colors.text,
    fontSize: 20,
    fontWeight: '900',
    letterSpacing: 0,
  },
  commandDescription: {
    color: colors.mutedText,
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: 0,
    lineHeight: 21,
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
