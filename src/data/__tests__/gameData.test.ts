import { expect, test } from '@jest/globals';
import { GAMES } from '../games';
import { MISSION_CARDS } from '../missionCards';
import { BALANCE_QUESTIONS, FINGER_QUESTIONS, TRUTH_QUESTIONS } from '../questions';
import { KING_COMMANDS } from '../kingCommands';

const uniqueValues = (values: readonly string[]) => new Set(values).size === values.length;
const hasText = (value: string) => value.trim().length > 0;

test('defines exactly 10 games with intro copy and routes', () => {
  expect(GAMES).toHaveLength(10);
  expect(GAMES.map((game) => game.name)).toEqual([
    '운명의 룰렛',
    '악어 덥석',
    '술통 몬스터',
    '폭탄 돌리기',
    '랜덤 미션 카드',
    '반응속도 터치',
    '왕 뽑기',
    '밸런스 소수결',
    '진실 혹은 벌칙',
    '손가락 접기',
  ]);
  expect(GAMES.map((game) => game.route)).toEqual([
    '/games/roulette',
    '/games/crocodile',
    '/games/barrel-monster',
    '/games/bomb-pass',
    '/games/mission-card',
    '/games/reaction-touch',
    '/games/king',
    '/games/balance',
    '/games/truth-or-penalty',
    '/games/finger-fold',
  ]);
  expect(GAMES.every((game) => game.intro.includes('화면을 터치하면 시작합니다.'))).toBe(true);
  expect(GAMES.every((game) => game.route.startsWith('/games/'))).toBe(true);
});

test('keeps game definitions complete and unique', () => {
  expect(uniqueValues(GAMES.map((game) => game.id))).toBe(true);
  expect(uniqueValues(GAMES.map((game) => game.route))).toBe(true);
  expect(GAMES.every((game) => game.bannerAllowedDuringGame === false)).toBe(true);
  expect(GAMES.every((game) => hasText(game.name) && hasText(game.intro) && hasText(game.route))).toBe(true);
});

test('ships internal cards and question packs', () => {
  expect(MISSION_CARDS.length).toBeGreaterThanOrEqual(7);
  expect(KING_COMMANDS.length).toBeGreaterThanOrEqual(5);
  expect(BALANCE_QUESTIONS.length).toBeGreaterThanOrEqual(6);
  expect(FINGER_QUESTIONS.length).toBeGreaterThanOrEqual(8);
  expect(TRUTH_QUESTIONS.mild.length).toBeGreaterThanOrEqual(5);
  expect(TRUTH_QUESTIONS.normal.length).toBeGreaterThanOrEqual(5);
  expect(TRUTH_QUESTIONS.spicy.length).toBeGreaterThanOrEqual(5);
});

test('keeps card and command data complete and unique', () => {
  expect(uniqueValues(MISSION_CARDS.map((card) => card.id))).toBe(true);
  expect(MISSION_CARDS.every((card) => hasText(card.title) && hasText(card.description))).toBe(true);

  expect(uniqueValues(KING_COMMANDS.map((command) => command.id))).toBe(true);
  expect(KING_COMMANDS.every((command) => hasText(command.title) && hasText(command.description))).toBe(true);
});

test('keeps question packs non-empty', () => {
  expect(BALANCE_QUESTIONS.every((question) => hasText(question.optionA) && hasText(question.optionB))).toBe(true);
  expect(FINGER_QUESTIONS.every(hasText)).toBe(true);
  expect(Object.values(TRUTH_QUESTIONS).every((questions) => questions.every(hasText))).toBe(true);
});

test('exports frozen data packs to prevent runtime mutation', () => {
  expect(Object.isFrozen(GAMES)).toBe(true);
  expect(Object.isFrozen(MISSION_CARDS)).toBe(true);
  expect(Object.isFrozen(KING_COMMANDS)).toBe(true);
  expect(Object.isFrozen(BALANCE_QUESTIONS)).toBe(true);
  expect(Object.isFrozen(FINGER_QUESTIONS)).toBe(true);
  expect(Object.isFrozen(TRUTH_QUESTIONS)).toBe(true);
  expect(Object.isFrozen(TRUTH_QUESTIONS.mild)).toBe(true);
  expect(Object.isFrozen(TRUTH_QUESTIONS.normal)).toBe(true);
  expect(Object.isFrozen(TRUTH_QUESTIONS.spicy)).toBe(true);
});

if (false) {
  // @ts-expect-error GAMES is exported as a readonly data pack.
  GAMES.push(GAMES[0]);
  // @ts-expect-error Game definitions expose readonly fields.
  GAMES[0].route = '/games/roulette';
  // @ts-expect-error Mission cards are exported as a readonly data pack.
  MISSION_CARDS.push(MISSION_CARDS[0]);
  // @ts-expect-error Mission card definitions expose readonly fields.
  MISSION_CARDS[0].title = 'mutated';
  // @ts-expect-error King commands are exported as a readonly data pack.
  KING_COMMANDS.push(KING_COMMANDS[0]);
  // @ts-expect-error Balance questions are exported as a readonly data pack.
  BALANCE_QUESTIONS.push(BALANCE_QUESTIONS[0]);
  // @ts-expect-error Finger questions are exported as a readonly data pack.
  FINGER_QUESTIONS.push('mutated');
  // @ts-expect-error Truth question groups are exported as readonly arrays.
  TRUTH_QUESTIONS.mild.push('mutated');
}
