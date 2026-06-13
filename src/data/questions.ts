export type TruthIntensity = 'mild' | 'normal' | 'spicy';
export type BalanceQuestion = { readonly id: string; readonly optionA: string; readonly optionB: string };
export type TruthQuestions = Readonly<Record<TruthIntensity, readonly string[]>>;

export const BALANCE_QUESTIONS = Object.freeze([
  {
    id: 'late-night-snack',
    optionA: '늦은 밤 라면',
    optionB: '아침에 디저트',
  },
  {
    id: 'trip-style',
    optionA: '계획표 꽉 찬 여행',
    optionB: '즉흥으로 움직이는 여행',
  },
  {
    id: 'music-choice',
    optionA: '하루 종일 같은 노래',
    optionB: '노래 없이 하루 보내기',
  },
  {
    id: 'chat-style',
    optionA: '짧게 바로 답장',
    optionB: '길게 한 번에 답장',
  },
  {
    id: 'movie-seat',
    optionA: '맨 앞자리에서 영화 보기',
    optionB: '맨 뒷자리에서 영화 보기',
  },
  {
    id: 'weather-pick',
    optionA: '비 오는 휴일',
    optionB: '바람 많이 부는 평일',
  },
] as const satisfies readonly BalanceQuestion[]);

export const FINGER_QUESTIONS = Object.freeze([
  '오늘 사진을 한 장이라도 찍었다.',
  '최근 일주일 안에 길을 잘못 든 적이 있다.',
  '알람을 끄고 다시 잔 적이 있다.',
  '메시지를 읽고 답장을 미룬 적이 있다.',
  '친구에게 추천받은 노래를 반복해서 들은 적이 있다.',
  '배달 메뉴를 고르는 데 10분 넘게 걸린 적이 있다.',
  '우산을 챙겼는데 비가 오지 않은 적이 있다.',
  '웃음을 참으려다 실패한 적이 있다.',
] as const satisfies readonly string[]);

export const TRUTH_QUESTIONS = Object.freeze({
  mild: Object.freeze([
    '요즘 가장 자주 듣는 노래는 무엇인가요?',
    '최근에 가장 맛있게 먹은 음식은 무엇인가요?',
    '하루 휴가가 생기면 가장 먼저 하고 싶은 일은 무엇인가요?',
    '어릴 때 좋아했던 별명이나 캐릭터가 있나요?',
    '최근에 작게라도 뿌듯했던 순간은 언제인가요?',
  ] as const),
  normal: Object.freeze([
    '모임에서 가장 먼저 친해지고 싶은 사람의 특징은 무엇인가요?',
    '요즘 고치고 싶은 작은 습관이 있나요?',
    '최근에 괜히 민망했던 순간이 있었나요?',
    '친구들이 나를 어떤 사람으로 기억해 주면 좋겠나요?',
    '계획이 틀어졌을 때 나는 보통 어떻게 반응하나요?',
  ] as const),
  spicy: Object.freeze([
    '최근에 살짝 질투가 났던 순간이 있었나요?',
    '첫인상과 가장 달라 보였던 사람이 있나요?',
    '나만 알고 싶은 취향이나 취미가 있나요?',
    '분위기를 띄우려고 해 본 가장 과감한 행동은 무엇인가요?',
    '오늘 모임에서 가장 예상 밖이었던 순간은 무엇인가요?',
  ] as const),
} as const satisfies TruthQuestions);
