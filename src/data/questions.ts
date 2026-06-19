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
  '좋아하는 사람에게 먼저 연락해 본 적이 있다.',
  '전 애인의 SNS를 몰래 본 적이 있다.',
  '마음에 드는 사람 앞에서 일부러 쿨한 척한 적이 있다.',
  '단톡방을 읽고도 안 읽은 척한 적이 있다.',
  '친구에게 말하지 않은 관심 있는 사람이 있다.',
  '고백 타이밍을 놓친 적이 있다.',
  '좋아하는 티를 숨기려고 일부러 장난친 적이 있다.',
  '비밀로 하고 싶은 취향이 있다.',
  '오늘 이 자리에서 가장 궁금한 사람이 있다.',
  '친구의 연애 이야기를 듣고 속으로 놀란 적이 있다.',
  '썸인지 아닌지 헷갈린 적이 있다.',
  '괜히 질투가 나서 아닌 척한 적이 있다.',
  '연락을 기다리면서 휴대폰을 계속 확인한 적이 있다.',
  '친구에게도 아직 말하지 않은 작은 비밀이 있다.',
  '친구가 모르는 썸이나 연락 상대가 있다.',
  '설렌 대화를 캡처해 둔 적이 있다.',
  '마음에 드는 사람에게 일부러 답장을 늦게 한 적이 있다.',
  '누군가의 플러팅인지 혼자 고민한 적이 있다.',
  '이 모임에서 둘만 있으면 어색할 사람이 있다.',
  '좋아하는 사람 앞에서 일부러 다른 사람 이야기를 꺼낸 적이 있다.',
  '친구의 비밀을 듣고 속으로 오래 기억한 적이 있다.',
  '오늘 나온 이야기 중 더 캐묻고 싶은 게 있다.',
] as const satisfies readonly string[]);

export const TRUTH_QUESTIONS = Object.freeze({
  mild: Object.freeze([
    '오늘 이 자리에서 가장 먼저 눈에 들어온 사람은 누구인가요?',
    '오늘 대답하기 살짝 망설여지는 질문을 하나 만들어 본다면 무엇인가요?',
    '오늘 한 말 중 조금 포장해서 말한 것이 있나요?',
    '이 자리에서 아직 어색한 사람이 있다면 몇 번인가요?',
    '오늘 가장 신경 쓰인 참가자는 몇 번인가요?',
  ] as const),
  normal: Object.freeze([
    '이 자리에서 둘만 남으면 가장 어색할 것 같은 사람은 몇 번인가요?',
    '최근 연락을 기다린 사람이 있었나요?',
    '친구에게 아직 말하지 않은 관심 있는 사람이 있나요?',
    '오늘 가장 더 알고 싶은 참가자는 몇 번인가요?',
    '방금 전까지 눈치 보고 있던 일이 있나요?',
  ] as const),
  spicy: Object.freeze([
    '이 자리에서 호감도가 올라간 사람이 있다면 몇 번인가요?',
    '최근 설렌 대화를 한 적이 있나요?',
    '누군가에게 일부러 답장을 늦게 한 적이 있나요?',
    '오늘 나온 이야기 중 더 캐묻고 싶은 비밀이 있나요?',
    '이 자리에서 제일 속마음을 숨기고 있을 것 같은 사람은 몇 번인가요?',
  ] as const),
} as const satisfies TruthQuestions);
