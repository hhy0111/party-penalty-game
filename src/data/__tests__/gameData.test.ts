import { describe, expect, test } from '@jest/globals';
import { GAMES } from '../games';
import { MISSION_CARDS } from '../missionCards';
import { BALANCE_QUESTIONS, FINGER_QUESTIONS, TRUTH_QUESTIONS } from '../questions';
import { KING_COMMANDS } from '../kingCommands';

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
  expect(GAMES.every((game) => game.intro.includes('화면을 터치하면 시작합니다.'))).toBe(true);
  expect(GAMES.every((game) => game.route.startsWith('/games/'))).toBe(true);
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
