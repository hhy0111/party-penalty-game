export type MissionAction = 'current' | 'left' | 'right';

export type PenaltyCounts = Record<number, number>;

export function buildPlayers(count: number): number[] {
  if (count < 2 || count > 10) {
    throw new Error('Participant count must be between 2 and 10');
  }
  return Array.from({ length: count }, (_, index) => index + 1);
}

export function formatPlayer(playerNumber: number): string {
  return `${playerNumber}번`;
}

export function createPenaltyCounts(players: number[]): PenaltyCounts {
  return Object.fromEntries(players.map((player) => [player, 0]));
}

export function getNextPlayerIndex(currentPlayerIndex: number, players: number[]): number {
  return (currentPlayerIndex + 1) % players.length;
}

export function getNextPlayerNumber(currentPlayerNumber: number, players: number[]): number {
  const currentPlayerIndex = players.indexOf(currentPlayerNumber);
  return players[getNextPlayerIndex(currentPlayerIndex, players)];
}

export function getPreviousPlayerNumber(currentPlayerNumber: number, players: number[]): number {
  const currentPlayerIndex = players.indexOf(currentPlayerNumber);
  return players[(currentPlayerIndex - 1 + players.length) % players.length];
}

export function pickRandomItem<T>(items: T[], random = Math.random): T {
  return items[Math.floor(random() * items.length)];
}

export function pickRandomPlayer(players: number[], random = Math.random): number {
  return pickRandomItem(players, random);
}

export function finishRoundState(input: {
  completedRoundCount: number;
  penaltyCounts: PenaltyCounts;
  penaltyPlayer: number;
}) {
  const completedRoundCount = input.completedRoundCount + 1;
  return {
    completedRoundCount,
    penaltyCounts: {
      ...input.penaltyCounts,
      [input.penaltyPlayer]: (input.penaltyCounts[input.penaltyPlayer] ?? 0) + 1,
    },
    shouldShowAdAfterRound: completedRoundCount > 3 && completedRoundCount % 10 === 0,
  };
}

export function resolveMissionTarget(
  card: { action: MissionAction },
  currentPlayerIndex: number,
  players: number[],
): number {
  if (card.action === 'current') return players[currentPlayerIndex];
  if (card.action === 'left') return getPreviousPlayerNumber(players[currentPlayerIndex], players);
  return getNextPlayerNumber(players[currentPlayerIndex], players);
}

function getRandomIndex(length: number, random: () => number): number {
  const value = random();
  return value >= 1 ? Math.floor(value) % length : Math.floor(value * length);
}

export function resolveBalanceTarget(
  choices: { A: number[]; B: number[] },
  players: number[],
  random = Math.random,
): number {
  if (choices.A.length === choices.B.length) {
    return players[getRandomIndex(players.length, random)];
  }

  const minority = choices.A.length < choices.B.length ? choices.A : choices.B;
  return minority[getRandomIndex(minority.length, random)];
}
