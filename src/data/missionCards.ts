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
    title: '카드 주인 봉투',
    description: '봉투를 열 때까지 대상 번호는 공개되지 않습니다.',
    action: 'current',
  },
  {
    id: 'left-player',
    title: '왼쪽 시계 봉투',
    description: '왼쪽 흐름의 봉투를 열어 결과를 확인합니다.',
    action: 'left',
  },
  {
    id: 'right-player',
    title: '오른쪽 시계 봉투',
    description: '오른쪽 흐름의 봉투를 열어 결과를 확인합니다.',
    action: 'right',
  },
  {
    id: 'pick-one',
    title: '지목권 카드',
    description: '카드를 뽑은 참가자가 한 명을 직접 고릅니다.',
    action: 'pick',
  },
  {
    id: 'exempt-round',
    title: '면제권 카드',
    description: '카드를 뽑은 참가자는 빠지고, 남은 후보 봉투를 엽니다.',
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
