import { useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { releaseGameArtSources } from '@/assets/releaseAssets';
import { GameHeader } from '@/components/GameHeader';
import { GameMenu } from '@/components/GameMenu';
import { GameStage } from '@/components/GameStage';
import { HugeTurnDisplay } from '@/components/HugeTurnDisplay';
import { PenaltyRevealOverlay } from '@/components/PenaltyRevealOverlay';
import { PrimaryActionButton } from '@/components/PrimaryActionButton';
import { Screen } from '@/components/Screen';
import { TurnGateOverlay } from '@/components/TurnGateOverlay';
import { MISSION_CARDS, type MissionCard } from '@/data/missionCards';
import { usePenaltyReveal } from '@/hooks/usePenaltyReveal';
import { resolveMissionTarget } from '@/services/gameEngine';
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
  const [selectionMode, setSelectionMode] = useState<'pick' | 'rockPaperScissors' | 'safePass' | null>(null);
  const [pendingEnvelopeTarget, setPendingEnvelopeTarget] = useState<number | null>(null);
  const [openingEnvelope, setOpeningEnvelope] = useState<number | null>(null);
  const { cancelPenaltyReveal, finishWithPenaltyReveal, isPenaltyRevealing, penaltyRevealPlayer } = usePenaltyReveal({
    dispatch,
    preRevealDelayMs: 650,
  });
  const players = state.players;
  const currentPlayer = players[state.currentPlayerIndex] ?? players[0] ?? 1;
  const nextPlayer = players[(state.currentPlayerIndex + 1) % players.length];
  const canDrawCard = !card || card.action === 'redraw';

  const finishWithPlayer = (penaltyPlayer: number) => {
    if (!players.includes(penaltyPlayer)) {
      return;
    }
    finishWithPenaltyReveal(penaltyPlayer);
  };

  const openEnvelope = (envelope: number, penaltyPlayer: number) => {
    if (openingEnvelope !== null || isPenaltyRevealing) {
      return;
    }
    setOpeningEnvelope(envelope);
    finishWithPlayer(penaltyPlayer);
  };

  const drawCard = () => {
    if (isPenaltyRevealing || !canDrawCard) {
      return;
    }
    const nextCard = MISSION_CARDS[getRandomIndex(MISSION_CARDS.length)];
    setCard(nextCard);
    setSelectionMode(null);
    setPendingEnvelopeTarget(null);
    setOpeningEnvelope(null);

    if (nextCard.action === 'current' || nextCard.action === 'left' || nextCard.action === 'right') {
      setPendingEnvelopeTarget(resolveMissionTarget(nextCard, state.currentPlayerIndex, players));
      return;
    }

    if (nextCard.action === 'exempt') {
      setSelectionMode('safePass');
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
    setPendingEnvelopeTarget(null);
    setOpeningEnvelope(null);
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
          gameName="랜덤 미션 카드"
          currentPlayerNumber={currentPlayer}
          nextPlayerNumber={nextPlayer}
          onMenuPress={() => setMenuVisible(true)}
        />

        <HugeTurnDisplay label="현재 차례" playerNumber={currentPlayer} accentColor={colors.yellow} />

        <GameStage variant="mission" style={styles.visualStage} contentStyle={styles.stageContent}>
          <Pressable
            accessibilityRole="button"
            disabled={!canDrawCard}
            onPress={drawCard}
            style={({ pressed }) => [styles.card, pressed && canDrawCard ? styles.pressed : null, !canDrawCard ? styles.lockedCard : null]}
          >
            <View style={styles.cardArtFrame}>
              <Image resizeMode="contain" source={releaseGameArtSources.mission} style={styles.cardArt} testID="mission-card-object" />
            </View>
            <Text style={styles.cardEyebrow}>{card ? '미션 카드' : '카드 뒷면'}</Text>
            <Text style={styles.cardTitle}>{card ? card.title : '?'}</Text>
            <Text style={styles.cardDescription}>{card ? card.description : '눌러서 카드를 뽑으세요'}</Text>
          </Pressable>
        </GameStage>

        {pendingEnvelopeTarget !== null ? (
          <View style={styles.envelopePanel}>
            <Text style={styles.sectionTitle}>봉투 하나를 열어주세요</Text>
            <Text style={styles.sectionHint}>번호는 열기 전까지 공개하지 않습니다.</Text>
            <View style={styles.envelopeRow}>
              {[1, 2, 3].map((envelope) => renderEnvelopeChoice({
                envelope,
                label: `봉투 ${envelope}`,
                openingEnvelope,
                onPress: () => openEnvelope(envelope, pendingEnvelopeTarget),
              }))}
            </View>
          </View>
        ) : null}

        {selectionMode === 'safePass' ? (
          <View style={styles.envelopePanel}>
            <Text style={styles.sectionTitle}>후보 봉투 선택</Text>
            <Text style={styles.sectionHint}>현재 참가자는 빠지고, 남은 후보 봉투 중 하나를 엽니다.</Text>
            <View style={styles.envelopeRow}>
              {players
                .filter((player) => player !== currentPlayer)
                .map((player, index) => renderEnvelopeChoice({
                  envelope: index + 1,
                  label: `후보 봉투 ${index + 1}`,
                  openingEnvelope,
                  onPress: () => openEnvelope(index + 1, player),
                }))}
            </View>
          </View>
        ) : null}

        {selectionMode && selectionMode !== 'safePass' ? (
          <View style={styles.playerGrid}>
            <Text style={styles.sectionTitle}>{getSelectionTitle(selectionMode)}</Text>
            {players
              .map((player) => (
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

        {canDrawCard ? <PrimaryActionButton title="카드 뽑기" onPress={drawCard} variant="yellow" /> : null}
      </View>

      <TurnGateOverlay playerNumber={currentPlayer} nextPlayerNumber={nextPlayer} accentColor={colors.yellow} />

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

function renderEnvelopeChoice({
  envelope,
  label,
  openingEnvelope,
  onPress,
}: {
  envelope: number;
  label: string;
  openingEnvelope: number | null;
  onPress: () => void;
}) {
  const isOpening = openingEnvelope === envelope;
  const isLocked = openingEnvelope !== null && !isOpening;
  return (
    <Pressable
      key={`${label}-${envelope}`}
      accessibilityRole="button"
      accessibilityLabel={label.startsWith('후보') ? label : `미션 ${label}`}
      disabled={isLocked || isOpening}
      onPress={onPress}
      style={({ pressed }) => [styles.envelopeCard, pressed ? styles.pressed : null, isOpening ? styles.envelopeCardOpening : null, isLocked ? styles.objectLocked : null]}
    >
      <View style={[styles.envelopeObject, isOpening ? styles.envelopeObjectOpening : null]}>
        <View style={styles.envelopeFlap} />
        <View style={styles.envelopeFoldLeft} />
        <View style={styles.envelopeFoldRight} />
        <View style={styles.envelopeSeal} />
        <Text style={styles.envelopeMark}>{isOpening ? 'OPEN' : '?'}</Text>
      </View>
      <Text style={styles.envelopeText}>{isOpening ? '개봉 중' : label}</Text>
    </Pressable>
  );
}

function getSelectionTitle(selectionMode: 'pick' | 'rockPaperScissors' | 'safePass') {
  const titles = {
    pick: '대상 선택',
    rockPaperScissors: '진 사람 선택',
    safePass: '후보 봉투 선택',
  } satisfies Record<typeof selectionMode, string>;
  return titles[selectionMode];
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
    flex: 1,
    minHeight: 240,
  },
  stageContent: {
    flex: 1,
  },
  card: {
    flex: 1,
    minHeight: 260,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.yellow,
    borderRadius: radius.lg,
    backgroundColor: 'rgba(24,28,42,0.72)',
    padding: spacing.lg,
    gap: spacing.sm,
  },
  cardArtFrame: {
    width: 132,
    height: 132,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xs,
  },
  cardArt: {
    width: '100%',
    height: '100%',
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
  envelopePanel: {
    gap: spacing.sm,
    borderWidth: 1,
    borderColor: 'rgba(255,220,94,0.32)',
    borderRadius: radius.lg,
    backgroundColor: 'rgba(24,28,42,0.7)',
    padding: spacing.md,
  },
  envelopeRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  envelopeCard: {
    flex: 1,
    minHeight: 128,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.yellow,
    borderRadius: radius.md,
    backgroundColor: 'rgba(255,220,94,0.14)',
    gap: spacing.xs,
  },
  envelopeCardOpening: {
    borderColor: colors.coral,
    backgroundColor: 'rgba(255,77,109,0.18)',
  },
  envelopeObject: {
    width: 86,
    height: 58,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: colors.yellow,
    borderRadius: radius.sm,
    backgroundColor: '#2E3141',
  },
  envelopeObjectOpening: {
    transform: [{ rotate: '-4deg' }, { scale: 1.06 }],
    borderColor: colors.coral,
  },
  envelopeFlap: {
    position: 'absolute',
    top: -16,
    width: 64,
    height: 64,
    borderLeftWidth: 2,
    borderBottomWidth: 2,
    borderColor: 'rgba(255,220,94,0.8)',
    transform: [{ rotate: '45deg' }],
  },
  envelopeFoldLeft: {
    position: 'absolute',
    left: 8,
    bottom: 10,
    width: 48,
    height: 2,
    backgroundColor: 'rgba(255,255,255,0.22)',
    transform: [{ rotate: '28deg' }],
  },
  envelopeFoldRight: {
    position: 'absolute',
    right: 8,
    bottom: 10,
    width: 48,
    height: 2,
    backgroundColor: 'rgba(255,255,255,0.22)',
    transform: [{ rotate: '-28deg' }],
  },
  envelopeSeal: {
    position: 'absolute',
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: colors.coral,
  },
  envelopeMark: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '900',
    letterSpacing: 0,
  },
  envelopeText: {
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
  lockedCard: {
    opacity: 1,
  },
});
