export type KingCommandAction = 'pick' | 'left' | 'right' | 'randomExceptKing' | 'duelLoser';

export type KingCommand = {
  readonly id: string;
  readonly title: string;
  readonly description: string;
  readonly action: KingCommandAction;
};

export const KING_COMMANDS = Object.freeze([
  {
    id: 'pick-one',
    title: '한 명 지목',
    description: '왕이 벌칙 대상 한 명을 직접 지목합니다.',
    action: 'pick',
  },
  {
    id: 'left-player',
    title: '왼쪽 참가자 벌칙',
    description: '왕의 왼쪽 참가자가 벌칙 대상입니다.',
    action: 'left',
  },
  {
    id: 'right-player',
    title: '오른쪽 참가자 벌칙',
    description: '왕의 오른쪽 참가자가 벌칙 대상입니다.',
    action: 'right',
  },
  {
    id: 'random-except-king',
    title: '왕 제외 랜덤 한 명',
    description: '왕을 제외한 참가자 중 무작위 한 명이 벌칙 대상입니다.',
    action: 'randomExceptKing',
  },
  {
    id: 'duel-loser',
    title: '왕과 대결해서 진 사람',
    description: '왕과 간단한 대결을 해서 진 참가자가 벌칙 대상입니다.',
    action: 'duelLoser',
  },
] as const satisfies readonly KingCommand[]);
