import { useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { releaseGameArtSources } from '@/assets/releaseAssets';
import { GameHeader } from '@/components/GameHeader';
import { GameMenu } from '@/components/GameMenu';
import { GameStage } from '@/components/GameStage';
import { PenaltyRevealOverlay } from '@/components/PenaltyRevealOverlay';
import { PrimaryActionButton } from '@/components/PrimaryActionButton';
import { Screen } from '@/components/Screen';
import { TurnGateOverlay } from '@/components/TurnGateOverlay';
import { KING_COMMANDS, type KingCommand } from '@/data/kingCommands';
import { usePenaltyReveal } from '@/hooks/usePenaltyReveal';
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
  const [sealedCommandTarget, setSealedCommandTarget] = useState<number | null>(null);
  const [sealedCommandTitle, setSealedCommandTitle] = useState<string | null>(null);
  const [openingSeal, setOpeningSeal] = useState<number | null>(null);
  const { cancelPenaltyReveal, finishWithPenaltyReveal, isPenaltyRevealing, penaltyRevealPlayer } = usePenaltyReveal({
    dispatch,
    preRevealDelayMs: 700,
  });
  const players = state.players;
  const currentPlayer = king ?? players[state.currentPlayerIndex] ?? players[0] ?? 1;
  const currentPlayerPosition = Math.max(players.indexOf(currentPlayer), 0);
  const nextPlayer = players[(currentPlayerPosition + 1) % players.length];

  const finishWithPlayer = (penaltyPlayer: number) => {
    if (!players.includes(penaltyPlayer)) {
      return;
    }
    finishWithPenaltyReveal(penaltyPlayer);
  };

  const openSeal = (seal: number, penaltyPlayer: number) => {
    if (openingSeal !== null || isPenaltyRevealing) {
      return;
    }
    setOpeningSeal(seal);
    finishWithPlayer(penaltyPlayer);
  };

  const startDraw = () => {
    if (isPenaltyRevealing || king !== null) {
      return;
    }
    const drawnKing = players[getRandomIndex(players.length)];
    const commandStartIndex = getRandomIndex(KING_COMMANDS.length);
    setKing(drawnKing);
    setSelectionAction(null);
    setSealedCommandTarget(null);
    setSealedCommandTitle(null);
    setOpeningSeal(null);
    setCommands(Array.from({ length: 3 }, (_, index) => KING_COMMANDS[(commandStartIndex + index) % KING_COMMANDS.length]));
  };

  const resolveCommand = (command: KingCommand) => {
    if (isPenaltyRevealing) {
      return;
    }
    if (king === null) {
      return;
    }
    setSelectionAction(null);
    setSealedCommandTarget(null);
    setSealedCommandTitle(null);
    setOpeningSeal(null);
    if (command.action === 'left') {
      setSealedCommandTitle('왼쪽 왕명');
      setSealedCommandTarget(getPreviousPlayerNumber(king, players));
      return;
    }
    if (command.action === 'right') {
      setSealedCommandTitle('오른쪽 왕명');
      setSealedCommandTarget(getNextPlayerNumber(king, players));
      return;
    }
    if (command.action === 'randomExceptKing') {
      const candidates = players.filter((player) => player !== king);
      setSealedCommandTitle('비밀 왕명');
      setSealedCommandTarget(candidates.length > 0 ? pickRandomPlayer(candidates) : king);
      return;
    }
    setSelectionAction(command.action);
  };

  const restartGame = () => {
    setKing(null);
    setCommands([]);
    setSelectionAction(null);
    setSealedCommandTarget(null);
    setSealedCommandTitle(null);
    setOpeningSeal(null);
    cancelPenaltyReveal();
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
    <Screen backgroundVariant="gameplay">
      <View style={styles.container}>
        <GameHeader
          gameName="왕 뽑기"
          currentPlayerNumber={currentPlayer}
          nextPlayerNumber={nextPlayer}
          onMenuPress={() => setMenuVisible(true)}
        />

        <GameStage variant="king" style={styles.visualStage} contentStyle={styles.stageContent}>
          <Image resizeMode="contain" source={releaseGameArtSources.king} style={styles.kingArt} testID="king-crown-object" />
          <View style={styles.kingIdentity}>
            <Text style={styles.kingIdentityLabel}>{king === null ? '왕을 뽑아주세요' : '이번 판 왕'}</Text>
            <View style={styles.kingBadge}>
              <Text style={styles.kingBadgePrefix}>{king === null ? '대기' : '왕'}</Text>
              <Text style={styles.kingBadgeNumber}>{king === null ? '?' : `${king}번`}</Text>
            </View>
            <Text style={styles.kingHint}>벌칙 대상은 왕명 공개 전까지 숨겨집니다.</Text>
          </View>
        </GameStage>

        {king !== null && selectionAction === null && sealedCommandTarget === null ? (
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

        {sealedCommandTarget !== null ? (
          <View style={styles.sealedPanel}>
            <Text style={styles.sectionTitle}>{sealedCommandTitle ?? '왕명 봉인'}</Text>
            <Text style={styles.sectionHint}>왕명을 열기 전까지 대상 번호는 공개하지 않습니다.</Text>
            <View style={styles.sealRow}>
              {[1, 2, 3].map((seal) => renderSealChoice({
                seal,
                openingSeal,
                onPress: () => openSeal(seal, sealedCommandTarget),
              }))}
            </View>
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

        {king === null ? <PrimaryActionButton title="왕 뽑기 시작" onPress={startDraw} variant="yellow" /> : null}
      </View>

      <TurnGateOverlay playerNumber={currentPlayer} nextPlayerNumber={nextPlayer} accentColor={colors.yellow} turnKey={king ?? 'draw'} />

      <GameMenu
        visible={menuVisible}
        onClose={() => setMenuVisible(false)}
        onReselectPlayers={() => router.push('/player-count')}
        onReselectGame={() => router.push('/game-list')}
        onShowIntro={() => router.push('/game-intro')}
        onRestartGame={restartGame}
        onGoMain={() => router.push('/')}
      />
      <PenaltyRevealOverlay playerNumber={penaltyRevealPlayer} />
    </Screen>
  );
}

function getCommandTitle(action: KingCommand['action']) {
  const titles: Record<KingCommand['action'], string> = {
    pick: '왕의 지목권',
    left: '왼쪽 왕명',
    right: '오른쪽 왕명',
    randomExceptKing: '비밀 왕명',
    duelLoser: '왕의 대결권',
  };
  return titles[action];
}

function getCommandDescription(action: KingCommand['action']) {
  const descriptions: Record<KingCommand['action'], string> = {
    pick: '왕이 직접 고르는 공개 명령입니다',
    left: '봉인을 열면 왼쪽 흐름이 공개됩니다',
    right: '봉인을 열면 오른쪽 흐름이 공개됩니다',
    randomExceptKing: '왕을 제외한 비밀 봉인을 엽니다',
    duelLoser: '왕과 겨룬 뒤 진 사람을 고릅니다',
  };
  return descriptions[action];
}

function renderSealChoice({ seal, openingSeal, onPress }: { seal: number; openingSeal: number | null; onPress: () => void }) {
  const isOpening = openingSeal === seal;
  const isLocked = openingSeal !== null && !isOpening;
  return (
    <Pressable
      key={seal}
      accessibilityRole="button"
      accessibilityLabel={`왕명 봉인 ${seal}`}
      disabled={isOpening || isLocked}
      onPress={onPress}
      style={({ pressed }) => [styles.sealCard, pressed ? styles.pressed : null, isOpening ? styles.sealCardOpening : null, isLocked ? styles.objectLocked : null]}
    >
      <View style={[styles.sealObject, isOpening ? styles.sealObjectOpening : null]}>
        <View style={styles.sealRibbonVertical} />
        <View style={styles.sealRibbonHorizontal} />
        <View style={styles.sealWax}>
          <Text style={styles.sealStamp}>王</Text>
        </View>
      </View>
      <Text style={styles.sealText}>{isOpening ? '개봉 중' : `봉인 ${seal}`}</Text>
    </Pressable>
  );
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
  visualStage: {
    minHeight: 220,
  },
  stageContent: {
    minHeight: 220,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
  },
  kingArt: {
    width: 118,
    height: 96,
  },
  kingIdentity: {
    alignItems: 'center',
    gap: spacing.xs,
  },
  kingIdentityLabel: {
    color: colors.text,
    fontSize: 22,
    fontWeight: '900',
    letterSpacing: 0,
    textAlign: 'center',
  },
  kingBadge: {
    minWidth: 176,
    minHeight: 78,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    borderWidth: 2,
    borderColor: colors.yellow,
    borderRadius: radius.lg,
    backgroundColor: 'rgba(255,220,94,0.14)',
    paddingHorizontal: spacing.lg,
  },
  kingBadgePrefix: {
    color: colors.yellow,
    fontSize: 24,
    fontWeight: '900',
    letterSpacing: 0,
  },
  kingBadgeNumber: {
    color: colors.text,
    fontSize: 46,
    fontWeight: '900',
    letterSpacing: 0,
    lineHeight: 54,
  },
  kingHint: {
    color: colors.mutedText,
    fontSize: 14,
    fontWeight: '800',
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
    backgroundColor: 'rgba(24,28,42,0.78)',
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
  sealedPanel: {
    gap: spacing.sm,
    borderWidth: 1,
    borderColor: 'rgba(255,220,94,0.34)',
    borderRadius: radius.lg,
    backgroundColor: 'rgba(24,28,42,0.7)',
    padding: spacing.md,
  },
  sealRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  sealCard: {
    flex: 1,
    minHeight: 128,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.yellow,
    borderRadius: radius.md,
    backgroundColor: 'rgba(255,220,94,0.15)',
    gap: spacing.xs,
  },
  sealCardOpening: {
    borderColor: colors.coral,
    backgroundColor: 'rgba(255,77,109,0.18)',
  },
  sealObject: {
    width: 84,
    height: 70,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: colors.yellow,
    borderRadius: radius.sm,
    backgroundColor: '#2D3040',
  },
  sealObjectOpening: {
    transform: [{ rotate: '4deg' }, { scale: 1.06 }],
    borderColor: colors.coral,
  },
  sealRibbonVertical: {
    position: 'absolute',
    width: 18,
    height: '100%',
    backgroundColor: 'rgba(255,220,94,0.32)',
  },
  sealRibbonHorizontal: {
    position: 'absolute',
    width: '100%',
    height: 16,
    backgroundColor: 'rgba(255,220,94,0.24)',
  },
  sealWax: {
    width: 46,
    height: 46,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 23,
    borderWidth: 2,
    borderColor: colors.yellow,
    backgroundColor: colors.coral,
  },
  sealStamp: {
    color: colors.text,
    fontSize: 24,
    fontWeight: '900',
    letterSpacing: 0,
  },
  sealText: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '900',
    letterSpacing: 0,
    textAlign: 'center',
  },
  objectLocked: {
    opacity: 0.45,
  },
  sectionTitle: {
    width: '100%',
    color: colors.text,
    fontSize: 18,
    fontWeight: '900',
    letterSpacing: 0,
  },
  sectionHint: {
    width: '100%',
    color: colors.mutedText,
    fontSize: 14,
    fontWeight: '800',
    letterSpacing: 0,
    lineHeight: 20,
  },
  playerButton: {
    minWidth: 96,
    flexGrow: 1,
  },
  pressed: {
    opacity: 0.82,
  },
});
