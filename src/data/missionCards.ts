export type MissionCardAction =
  | 'current'
  | 'left'
  | 'right'
  | 'pick'
  | 'exempt'
  | 'redraw'
  | 'rockPaperScissors';

export type MissionCard = {
  readonly id: string;
  readonly title: string;
  readonly description: string;
  readonly action: MissionCardAction;
};

export const MISSION_CARDS = Object.freeze([
  {
    id: 'current-turn',
    title: '현재 차례가 벌칙',
    description: '지금 카드를 뽑은 참가자가 벌칙 대상입니다.',
    action: 'current',
  },
  {
    id: 'left-player',
    title: '왼쪽 번호가 벌칙',
    description: '현재 참가자의 왼쪽 번호 참가자가 벌칙 대상입니다.',
    action: 'left',
  },
  {
    id: 'right-player',
    title: '오른쪽 번호가 벌칙',
    description: '현재 참가자의 오른쪽 번호 참가자가 벌칙 대상입니다.',
    action: 'right',
  },
  {
    id: 'pick-one',
    title: '한 명 지목하기',
    description: '카드를 뽑은 참가자가 벌칙 대상 한 명을 지목합니다.',
    action: 'pick',
  },
  {
    id: 'exempt-round',
    title: '이번 판 면제',
    description: '카드를 뽑은 참가자는 이번 판 벌칙 후보에서 제외됩니다.',
    action: 'exempt',
  },
  {
    id: 'redraw',
    title: '다시 뽑기',
    description: '이 카드를 제외하고 새 카드를 한 장 더 뽑습니다.',
    action: 'redraw',
  },
  {
    id: 'rock-paper-scissors',
    title: '전원 가위바위보',
    description: '모두 가위바위보를 해서 마지막에 진 참가자가 벌칙 대상입니다.',
    action: 'rockPaperScissors',
  },
] as const satisfies readonly MissionCard[]);
