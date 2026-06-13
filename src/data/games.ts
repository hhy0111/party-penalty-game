export type GameId =
  | 'roulette'
  | 'crocodile'
  | 'barrelMonster'
  | 'bombPass'
  | 'missionCard'
  | 'reactionTouch'
  | 'king'
  | 'balance'
  | 'truthOrPenalty'
  | 'fingerFold';

export type GameRoute =
  | '/games/roulette'
  | '/games/crocodile'
  | '/games/barrel-monster'
  | '/games/bomb-pass'
  | '/games/mission-card'
  | '/games/reaction-touch'
  | '/games/king'
  | '/games/balance'
  | '/games/truth-or-penalty'
  | '/games/finger-fold';

export type GameDefinition = {
  readonly id: GameId;
  readonly name: string;
  readonly route: GameRoute;
  readonly intro: string;
  readonly bannerAllowedDuringGame: false;
};

export const GAMES = Object.freeze([
  {
    id: 'roulette',
    name: '운명의 룰렛',
    route: '/games/roulette',
    intro: `룰렛을 돌려 벌칙 대상을 정해요.
멈춘 곳의 참가자가 당첨입니다.

화면을 터치하면 시작합니다.`,
    bannerAllowedDuringGame: false,
  },
  {
    id: 'crocodile',
    name: '악어 덥석',
    route: '/games/crocodile',
    intro: `차례대로 이빨을 하나씩 눌러요.
악어 입이 닫히면 벌칙 대상입니다.

화면을 터치하면 시작합니다.`,
    bannerAllowedDuringGame: false,
  },
  {
    id: 'barrelMonster',
    name: '술통 몬스터',
    route: '/games/barrel-monster',
    intro: `차례대로 통에 칼을 꽂아요.
몬스터가 튀어나오면 벌칙 대상입니다.

화면을 터치하면 시작합니다.`,
    bannerAllowedDuringGame: false,
  },
  {
    id: 'bombPass',
    name: '폭탄 돌리기',
    route: '/games/bomb-pass',
    intro: `차례대로 폭탄을 넘겨요.
터지는 순간 들고 있던 사람이 벌칙 대상입니다.

화면을 터치하면 시작합니다.`,
    bannerAllowedDuringGame: false,
  },
  {
    id: 'missionCard',
    name: '랜덤 미션 카드',
    route: '/games/mission-card',
    intro: `카드를 한 장 뽑아요.
나온 카드의 지시에 따라 벌칙자가 정해집니다.

화면을 터치하면 시작합니다.`,
    bannerAllowedDuringGame: false,
  },
  {
    id: 'reactionTouch',
    name: '반응속도 터치',
    route: '/games/reaction-touch',
    intro: `지금!이 나오면 빠르게 터치하세요.
가장 늦거나 실수한 사람이 벌칙 대상입니다.

화면을 터치하면 시작합니다.`,
    bannerAllowedDuringGame: false,
  },
  {
    id: 'king',
    name: '왕 뽑기',
    route: '/games/king',
    intro: `참가자 중 한 명이 왕이 됩니다.
왕의 선택으로 벌칙자가 정해집니다.

화면을 터치하면 시작합니다.`,
    bannerAllowedDuringGame: false,
  },
  {
    id: 'balance',
    name: '밸런스 소수결',
    route: '/games/balance',
    intro: `두 가지 중 하나를 선택해요.
소수 선택을 한 사람이 벌칙 대상입니다.

화면을 터치하면 시작합니다.`,
    bannerAllowedDuringGame: false,
  },
  {
    id: 'truthOrPenalty',
    name: '진실 혹은 벌칙',
    route: '/games/truth-or-penalty',
    intro: `질문에 답하거나 벌칙을 선택해요.
선택에 따라 벌칙자가 정해집니다.

화면을 터치하면 시작합니다.`,
    bannerAllowedDuringGame: false,
  },
  {
    id: 'fingerFold',
    name: '손가락 접기',
    route: '/games/finger-fold',
    intro: `질문에 해당하면 손가락을 접어요.
먼저 다 접은 사람이 벌칙 대상입니다.

화면을 터치하면 시작합니다.`,
    bannerAllowedDuringGame: false,
  },
] as const satisfies readonly GameDefinition[]);

export type DefinedGameId = (typeof GAMES)[number]['id'];
