# Party Penalty Game Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the approved Expo React Native party penalty mini-game app with numbered participants, 10 game modes, safety copy, mock ad flow, and neon party UI.

**Architecture:** Use Expo Router for screen routing, a React reducer/context store for global session state, pure service functions for game logic, and internal TypeScript data files for game copy, mission cards, questions, and command cards. Game screens share common header/menu/result components and call the same `finishRound` state action so round count, penalty counts, and mock ad eligibility stay consistent.

**Tech Stack:** Expo SDK 56, React Native, TypeScript, Expo Router, Jest with `jest-expo`, `@testing-library/react-native`, `expo-haptics` through a small adapter.

---

## File Structure

- `package.json`: Expo scripts, dependencies, and test scripts.
- `app.json`: Expo app metadata.
- `babel.config.js`: Expo Router and Reanimated Babel config.
- `jest.config.js`: `jest-expo` test configuration.
- `tsconfig.json`: TypeScript config with `@/*` path alias.
- `app/_layout.tsx`: Root Expo Router stack wrapped in `GameProvider`.
- `app/index.tsx`: Age notice route.
- `app/player-count.tsx`: Participant count route.
- `app/game-mode.tsx`: Random/manual mode route.
- `app/game-list.tsx`: Manual game list route.
- `app/game-intro.tsx`: Shared game intro route.
- `app/result.tsx`: Round result route.
- `app/ad-break.tsx`: Mock video ad break route.
- `app/settings.tsx`: Settings route.
- `app/games/*.tsx`: One route per game screen.
- `src/data/games.ts`: Game metadata and intro copy.
- `src/data/missionCards.ts`: Mission card data.
- `src/data/questions.ts`: Balance, truth, and finger-fold question data.
- `src/data/kingCommands.ts`: King command card data.
- `src/services/gameEngine.ts`: Pure game/session logic.
- `src/services/adService.ts`: Pure mock ad visibility and routing helpers.
- `src/services/hapticsService.ts`: Vibration adapter.
- `src/store/gameStore.tsx`: Reducer, actions, selectors, and provider.
- `src/theme/theme.ts`: Neon color, spacing, typography constants.
- `src/components/*.tsx`: Shared UI primitives.
- `src/screens/*.tsx`: Non-game screens.
- `src/screens/games/*.tsx`: Game screen implementations.
- `src/test/render.tsx`: Test render helper with provider.
- `src/**/__tests__/*.test.ts(x)`: Unit and smoke tests.

---

## Task 1: Scaffold Expo Project and Test Tooling

**Files:**
- Create: `package.json`
- Create: `app.json`
- Create: `babel.config.js`
- Create: `jest.config.js`
- Create: `tsconfig.json`
- Create: `app/_layout.tsx`
- Create: `app/index.tsx`
- Create: `src/test/render.tsx`

- [ ] **Step 1: Generate a current Expo TypeScript scaffold in a temporary folder**

Run from `D:\dev\app102`:

```powershell
npx create-expo-app@latest app-bootstrap --template blank-typescript
```

Expected: `app-bootstrap` contains a working Expo TypeScript app and `npm install` finishes successfully.

- [ ] **Step 2: Copy the scaffold into the repository root without copying nested Git metadata**

Run:

```powershell
$source = Resolve-Path .\app-bootstrap
$target = Resolve-Path .
Copy-Item -LiteralPath "$source\package.json" -Destination "$target\package.json" -Force
Copy-Item -LiteralPath "$source\app.json" -Destination "$target\app.json" -Force
Copy-Item -LiteralPath "$source\tsconfig.json" -Destination "$target\tsconfig.json" -Force
Copy-Item -LiteralPath "$source\assets" -Destination "$target\assets" -Recurse -Force
if ((Resolve-Path .\app-bootstrap).Path -eq "$target\app-bootstrap") {
  Remove-Item -LiteralPath .\app-bootstrap -Recurse -Force
}
```

Expected: root now has Expo scaffold files, while `docs/` and `.git/` remain untouched.

- [ ] **Step 3: Install routing, haptics, and test dependencies**

Run:

```powershell
npx expo install expo-router react-native-safe-area-context react-native-screens react-native-gesture-handler react-native-reanimated expo-haptics
npm install --save-dev jest jest-expo @testing-library/react-native @testing-library/jest-native react-test-renderer @types/jest
```

Expected: dependencies install without peer dependency errors.

- [ ] **Step 4: Replace root app config and test config**

Set `package.json` script and entry fields to include:

```json
{
  "main": "expo-router/entry",
  "scripts": {
    "start": "expo start",
    "android": "expo start --android",
    "ios": "expo start --ios",
    "web": "expo start --web",
    "test": "jest",
    "test:watch": "jest --watch",
    "typecheck": "tsc --noEmit"
  }
}
```

Set `babel.config.js` to:

```js
module.exports = function (api) {
  api.cache(true);
  return {
    presets: ['babel-preset-expo'],
    plugins: ['react-native-reanimated/plugin'],
  };
};
```

Create `jest.config.js`:

```js
module.exports = {
  preset: 'jest-expo',
  setupFilesAfterEnv: ['@testing-library/jest-native/extend-expect'],
  testPathIgnorePatterns: ['/node_modules/', '/.expo/'],
};
```

Update `tsconfig.json` compiler options:

```json
{
  "extends": "expo/tsconfig.base",
  "compilerOptions": {
    "strict": true,
    "baseUrl": ".",
    "paths": {
      "@/*": ["src/*"]
    }
  }
}
```

- [ ] **Step 5: Create a minimal router shell**

Create `app/_layout.tsx`:

```tsx
import 'react-native-gesture-handler';
import { Stack } from 'expo-router';
import { GameProvider } from '@/store/gameStore';

export default function RootLayout() {
  return (
    <GameProvider>
      <Stack screenOptions={{ headerShown: false }} />
    </GameProvider>
  );
}
```

Create `app/index.tsx`:

```tsx
import { AgeNoticeScreen } from '@/screens/AgeNoticeScreen';

export default AgeNoticeScreen;
```

Create `src/test/render.tsx`:

```tsx
import { PropsWithChildren, ReactElement } from 'react';
import { render } from '@testing-library/react-native';
import { GameProvider } from '@/store/gameStore';

function Providers({ children }: PropsWithChildren) {
  return <GameProvider>{children}</GameProvider>;
}

export function renderWithProviders(ui: ReactElement) {
  return render(ui, { wrapper: Providers });
}
```

- [ ] **Step 6: Run scaffold checks**

Run:

```powershell
npm run typecheck
npm test -- --runInBand
```

Expected: typecheck succeeds or only fails for app files not yet created in later tasks; Jest runs with no tests found only until tests are added.

- [ ] **Step 7: Commit scaffold**

```powershell
git add package.json package-lock.json app.json babel.config.js jest.config.js tsconfig.json app src/test assets
git commit -m "chore: scaffold expo app"
```

---

## Task 2: Build Pure Game Engine With TDD

**Files:**
- Create: `src/services/__tests__/gameEngine.test.ts`
- Create: `src/services/gameEngine.ts`

- [ ] **Step 1: Write failing tests for participant and round rules**

Create `src/services/__tests__/gameEngine.test.ts`:

```ts
import {
  buildPlayers,
  formatPlayer,
  getNextPlayerIndex,
  getPreviousPlayerNumber,
  createPenaltyCounts,
  finishRoundState,
  resolveBalanceTarget,
  resolveMissionTarget,
} from '../gameEngine';

describe('gameEngine participants', () => {
  test('builds numbered participants from 2 through 10 only', () => {
    expect(buildPlayers(4)).toEqual([1, 2, 3, 4]);
    expect(() => buildPlayers(1)).toThrow('Participant count must be between 2 and 10');
    expect(() => buildPlayers(11)).toThrow('Participant count must be between 2 and 10');
  });

  test('formats participant labels in Korean number style', () => {
    expect(formatPlayer(3)).toBe('3번');
  });

  test('wraps next and previous participant order', () => {
    const players = [1, 2, 3, 4];
    expect(getNextPlayerIndex(2, players)).toBe(3);
    expect(getNextPlayerIndex(3, players)).toBe(0);
    expect(getPreviousPlayerNumber(1, players)).toBe(4);
  });
});

describe('gameEngine rounds', () => {
  test('creates zero penalty counts for all participants', () => {
    expect(createPenaltyCounts([1, 2, 3])).toEqual({ 1: 0, 2: 0, 3: 0 });
  });

  test('increments round count, target penalty count, and ad flag on 10th round', () => {
    const result = finishRoundState({
      completedRoundCount: 9,
      penaltyCounts: { 1: 0, 2: 1, 3: 0 },
      penaltyPlayer: 3,
    });

    expect(result.completedRoundCount).toBe(10);
    expect(result.penaltyCounts).toEqual({ 1: 0, 2: 1, 3: 1 });
    expect(result.shouldShowAdAfterRound).toBe(true);
  });
});

describe('gameEngine target resolution', () => {
  test('resolves mission targets relative to current participant', () => {
    const players = [1, 2, 3, 4];
    expect(resolveMissionTarget({ action: 'current' }, 2, players)).toBe(3);
    expect(resolveMissionTarget({ action: 'left' }, 0, players)).toBe(4);
    expect(resolveMissionTarget({ action: 'right' }, 3, players)).toBe(1);
  });

  test('resolves balance minority and tie targets with injected random index', () => {
    expect(resolveBalanceTarget({ A: [1], B: [2, 3, 4] }, [1, 2, 3, 4], () => 0)).toBe(1);
    expect(resolveBalanceTarget({ A: [1, 2], B: [3, 4] }, [1, 2, 3, 4], () => 2)).toBe(3);
  });
});
```

- [ ] **Step 2: Run tests and verify RED**

Run:

```powershell
npm test -- src/services/__tests__/gameEngine.test.ts --runInBand
```

Expected: FAIL because `src/services/gameEngine.ts` does not exist.

- [ ] **Step 3: Implement minimal game engine**

Create `src/services/gameEngine.ts`:

```ts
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

export function getNextPlayerNumber(currentPlayerIndex: number, players: number[]): number {
  return players[getNextPlayerIndex(currentPlayerIndex, players)];
}

export function getPreviousPlayerNumber(currentPlayerIndex: number, players: number[]): number {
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
  if (card.action === 'left') return getPreviousPlayerNumber(currentPlayerIndex, players);
  return getNextPlayerNumber(currentPlayerIndex, players);
}

export function resolveBalanceTarget(
  choices: { A: number[]; B: number[] },
  players: number[],
  random = Math.random,
): number {
  if (choices.A.length === choices.B.length) {
    return players[Math.floor(random() * players.length)];
  }

  const minority = choices.A.length < choices.B.length ? choices.A : choices.B;
  return minority[Math.floor(random() * minority.length)];
}
```

- [ ] **Step 4: Run tests and verify GREEN**

Run:

```powershell
npm test -- src/services/__tests__/gameEngine.test.ts --runInBand
```

Expected: PASS.

- [ ] **Step 5: Commit game engine**

```powershell
git add src/services
git commit -m "feat: add core game engine"
```

---

## Task 3: Add Internal Game Data With Tests

**Files:**
- Create: `src/data/__tests__/gameData.test.ts`
- Create: `src/data/games.ts`
- Create: `src/data/missionCards.ts`
- Create: `src/data/questions.ts`
- Create: `src/data/kingCommands.ts`

- [ ] **Step 1: Write failing data integrity tests**

Create `src/data/__tests__/gameData.test.ts`:

```ts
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
```

- [ ] **Step 2: Run tests and verify RED**

```powershell
npm test -- src/data/__tests__/gameData.test.ts --runInBand
```

Expected: FAIL because data files do not exist.

- [ ] **Step 3: Create game metadata**

Create `src/data/games.ts` with `GameId`, `GameDefinition`, and all 10 entries. Each entry includes `id`, `name`, `route`, `intro`, and `bannerAllowedDuringGame: false`. Use the exact Korean intro copy from the approved design.

Required IDs:

```ts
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
```

- [ ] **Step 4: Create internal card and question data**

Create:

```ts
// src/data/missionCards.ts
export type MissionCardAction =
  | 'current'
  | 'left'
  | 'right'
  | 'pick'
  | 'exempt'
  | 'redraw'
  | 'rockPaperScissors';

export type MissionCard = {
  id: string;
  title: string;
  description: string;
  action: MissionCardAction;
};
```

Create at least the seven requested mission examples with safe party copy.

Create `src/data/questions.ts` with:

```ts
export type TruthIntensity = 'mild' | 'normal' | 'spicy';
export type BalanceQuestion = { id: string; optionA: string; optionB: string };
export type TruthQuestions = Record<TruthIntensity, string[]>;
```

Use friendly non-explicit questions only.

Create `src/data/kingCommands.ts` with:

```ts
export type KingCommandAction = 'pick' | 'left' | 'right' | 'randomExceptKing' | 'duelLoser';
export type KingCommand = {
  id: string;
  title: string;
  description: string;
  action: KingCommandAction;
};
```

- [ ] **Step 5: Run tests and verify GREEN**

```powershell
npm test -- src/data/__tests__/gameData.test.ts --runInBand
```

Expected: PASS.

- [ ] **Step 6: Commit data files**

```powershell
git add src/data
git commit -m "feat: add internal game data"
```

---

## Task 4: Implement Global Store With Reducer Tests

**Files:**
- Create: `src/store/__tests__/gameStore.test.ts`
- Create: `src/store/gameStore.tsx`

- [ ] **Step 1: Write failing store tests against reducer behavior**

Create `src/store/__tests__/gameStore.test.ts`:

```ts
import { gameReducer, initialGameState } from '../gameStore';

test('selecting participant count creates numbered players and resets session counts', () => {
  const state = gameReducer(initialGameState, { type: 'selectPlayerCount', count: 4 });

  expect(state.selectedPlayerCount).toBe(4);
  expect(state.players).toEqual([1, 2, 3, 4]);
  expect(state.penaltyCounts).toEqual({ 1: 0, 2: 0, 3: 0, 4: 0 });
  expect(state.completedRoundCount).toBe(0);
});

test('game selection preserves participant counts and penalty counts', () => {
  const withPlayers = gameReducer(initialGameState, { type: 'selectPlayerCount', count: 3 });
  const withPenalty = gameReducer(withPlayers, { type: 'finishRound', penaltyPlayer: 2 });
  const selected = gameReducer(withPenalty, { type: 'selectGame', gameId: 'roulette', mode: 'manual' });

  expect(selected.players).toEqual([1, 2, 3]);
  expect(selected.penaltyCounts[2]).toBe(1);
  expect(selected.currentGame).toBe('roulette');
  expect(selected.gameMode).toBe('manual');
});

test('finishing a round increments counts and sets ad flag on round 10', () => {
  let state = gameReducer(initialGameState, { type: 'selectPlayerCount', count: 2 });
  for (let round = 0; round < 10; round += 1) {
    state = gameReducer(state, { type: 'finishRound', penaltyPlayer: 1 });
  }

  expect(state.completedRoundCount).toBe(10);
  expect(state.penaltyCounts[1]).toBe(10);
  expect(state.shouldShowAdAfterRound).toBe(true);
});
```

- [ ] **Step 2: Run tests and verify RED**

```powershell
npm test -- src/store/__tests__/gameStore.test.ts --runInBand
```

Expected: FAIL because store file does not exist.

- [ ] **Step 3: Implement reducer, provider, and hook**

Create `src/store/gameStore.tsx` with:

```tsx
import { createContext, PropsWithChildren, useContext, useMemo, useReducer } from 'react';
import { GameId } from '@/data/games';
import { buildPlayers, createPenaltyCounts, finishRoundState, getNextPlayerIndex } from '@/services/gameEngine';

export type GameMode = 'random' | 'manual';
export type PenaltyLabel = '벌칙' | '음료 벌칙' | '미션 벌칙';

export type GameState = {
  selectedPlayerCount: number | null;
  players: number[];
  currentPlayerIndex: number;
  currentGame: GameId | null;
  gameMode: GameMode | null;
  completedRoundCount: number;
  penaltyCounts: Record<number, number>;
  shouldShowAdAfterRound: boolean;
  soundEnabled: boolean;
  vibrationEnabled: boolean;
  penaltyLabel: PenaltyLabel;
  lastPenaltyPlayer: number | null;
};

export const initialGameState: GameState = {
  selectedPlayerCount: null,
  players: [],
  currentPlayerIndex: 0,
  currentGame: null,
  gameMode: null,
  completedRoundCount: 0,
  penaltyCounts: {},
  shouldShowAdAfterRound: false,
  soundEnabled: true,
  vibrationEnabled: true,
  penaltyLabel: '벌칙',
  lastPenaltyPlayer: null,
};

export type GameAction =
  | { type: 'selectPlayerCount'; count: number }
  | { type: 'selectGame'; gameId: GameId; mode: GameMode }
  | { type: 'advanceTurn' }
  | { type: 'finishRound'; penaltyPlayer: number }
  | { type: 'clearAdFlag' }
  | { type: 'setSoundEnabled'; enabled: boolean }
  | { type: 'setVibrationEnabled'; enabled: boolean }
  | { type: 'setPenaltyLabel'; label: PenaltyLabel }
  | { type: 'resetSession' };

export function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case 'selectPlayerCount': {
      const players = buildPlayers(action.count);
      return {
        ...initialGameState,
        selectedPlayerCount: action.count,
        players,
        penaltyCounts: createPenaltyCounts(players),
      };
    }
    case 'selectGame':
      return { ...state, currentGame: action.gameId, gameMode: action.mode, shouldShowAdAfterRound: false };
    case 'advanceTurn':
      return { ...state, currentPlayerIndex: getNextPlayerIndex(state.currentPlayerIndex, state.players) };
    case 'finishRound': {
      const round = finishRoundState({
        completedRoundCount: state.completedRoundCount,
        penaltyCounts: state.penaltyCounts,
        penaltyPlayer: action.penaltyPlayer,
      });
      return { ...state, ...round, lastPenaltyPlayer: action.penaltyPlayer };
    }
    case 'clearAdFlag':
      return { ...state, shouldShowAdAfterRound: false };
    case 'setSoundEnabled':
      return { ...state, soundEnabled: action.enabled };
    case 'setVibrationEnabled':
      return { ...state, vibrationEnabled: action.enabled };
    case 'setPenaltyLabel':
      return { ...state, penaltyLabel: action.label };
    case 'resetSession':
      return initialGameState;
    default:
      return state;
  }
}

const GameContext = createContext<{
  state: GameState;
  dispatch: React.Dispatch<GameAction>;
} | null>(null);

export function GameProvider({ children }: PropsWithChildren) {
  const [state, dispatch] = useReducer(gameReducer, initialGameState);
  const value = useMemo(() => ({ state, dispatch }), [state]);
  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
}

export function useGameStore() {
  const value = useContext(GameContext);
  if (!value) {
    throw new Error('useGameStore must be used inside GameProvider');
  }
  return value;
}
```

- [ ] **Step 4: Run tests and verify GREEN**

```powershell
npm test -- src/store/__tests__/gameStore.test.ts --runInBand
```

Expected: PASS.

- [ ] **Step 5: Commit store**

```powershell
git add src/store
git commit -m "feat: add game session store"
```

---

## Task 5: Add Theme and Shared Components

**Files:**
- Create: `src/theme/theme.ts`
- Create: `src/components/Screen.tsx`
- Create: `src/components/PrimaryActionButton.tsx`
- Create: `src/components/HugeTurnDisplay.tsx`
- Create: `src/components/GameHeader.tsx`
- Create: `src/components/GameMenu.tsx`
- Create: `src/components/PenaltyScoreboard.tsx`
- Create: `src/components/AdBannerMock.tsx`

- [ ] **Step 1: Write a smoke test for key shared display behavior**

Create `src/components/__tests__/components.test.tsx`:

```tsx
import { render } from '@testing-library/react-native';
import { HugeTurnDisplay } from '../HugeTurnDisplay';
import { PenaltyScoreboard } from '../PenaltyScoreboard';

test('HugeTurnDisplay renders a large numbered participant label', () => {
  const { getByText } = render(<HugeTurnDisplay label="현재 차례" playerNumber={3} />);
  expect(getByText('현재 차례')).toBeTruthy();
  expect(getByText('3번')).toBeTruthy();
});

test('PenaltyScoreboard renders all penalty counts', () => {
  const { getByText } = render(<PenaltyScoreboard counts={{ 1: 1, 2: 0, 3: 2 }} />);
  expect(getByText('1번: 1회')).toBeTruthy();
  expect(getByText('2번: 0회')).toBeTruthy();
  expect(getByText('3번: 2회')).toBeTruthy();
});
```

- [ ] **Step 2: Run tests and verify RED**

```powershell
npm test -- src/components/__tests__/components.test.tsx --runInBand
```

Expected: FAIL because components do not exist.

- [ ] **Step 3: Implement neon theme and components**

Create `src/theme/theme.ts`:

```ts
export const colors = {
  background: '#10131F',
  surface: '#181C2A',
  surfaceStrong: '#21263A',
  text: '#FFFFFF',
  mutedText: '#B8C0D9',
  coral: '#FF4D6D',
  mint: '#20D0B6',
  yellow: '#FFDC5E',
  danger: '#FF365F',
  border: 'rgba(255,255,255,0.18)',
};

export const spacing = { xs: 6, sm: 10, md: 16, lg: 24, xl: 34 };
export const radius = { sm: 8, md: 12, lg: 18, xl: 28 };
```

Implement components with large touch targets, white text, and no nested card layouts. `GameMenu` owns the two confirmation modals and receives callbacks for participant reset, game reselect, intro replay, game restart, main navigation, and close.

- [ ] **Step 4: Run tests and verify GREEN**

```powershell
npm test -- src/components/__tests__/components.test.tsx --runInBand
```

Expected: PASS.

- [ ] **Step 5: Commit shared UI**

```powershell
git add src/theme src/components
git commit -m "feat: add neon shared components"
```

---

## Task 6: Implement Core Non-Game Screens

**Files:**
- Create: `src/screens/__tests__/coreScreens.test.tsx`
- Create: `src/screens/AgeNoticeScreen.tsx`
- Create: `src/screens/PlayerCountScreen.tsx`
- Create: `src/screens/GameModeSelectScreen.tsx`
- Create: `src/screens/GameListScreen.tsx`
- Create: `src/screens/GameIntroScreen.tsx`
- Create: `src/screens/ResultScreen.tsx`
- Create: `src/screens/AdBreakScreen.tsx`
- Create: `src/screens/SettingsScreen.tsx`
- Modify: `app/*.tsx`

- [ ] **Step 1: Write failing screen smoke tests**

Create `src/screens/__tests__/coreScreens.test.tsx`:

```tsx
import { renderWithProviders } from '@/test/render';
import { AgeNoticeScreen } from '../AgeNoticeScreen';
import { PlayerCountScreen } from '../PlayerCountScreen';
import { GameModeSelectScreen } from '../GameModeSelectScreen';
import { ResultScreen } from '../ResultScreen';
import { AdBreakScreen } from '../AdBreakScreen';

test('age notice shows safety copy', () => {
  const { getByText } = renderWithProviders(<AgeNoticeScreen />);
  expect(getByText('이 앱은 벌칙 대상을 정하는 파티 게임입니다.')).toBeTruthy();
  expect(getByText('미성년자는 이용할 수 없습니다.')).toBeTruthy();
});

test('player count screen shows only count buttons from 2 to 10', () => {
  const { getByText, queryByText } = renderWithProviders(<PlayerCountScreen />);
  expect(getByText('몇 명이서 할까요?')).toBeTruthy();
  expect(getByText('2명')).toBeTruthy();
  expect(getByText('10명')).toBeTruthy();
  expect(queryByText('이름')).toBeNull();
});

test('game mode screen shows random and manual choices', () => {
  const { getByText } = renderWithProviders(<GameModeSelectScreen />);
  expect(getByText('랜덤 게임 선택')).toBeTruthy();
  expect(getByText('게임 직접 선택')).toBeTruthy();
});

test('result screen emphasizes penalty target', () => {
  const { getByText } = renderWithProviders(<ResultScreen forcedPenaltyPlayer={3} />);
  expect(getByText('벌칙 대상')).toBeTruthy();
  expect(getByText('3번')).toBeTruthy();
});

test('ad break screen uses friendly opt-in copy', () => {
  const { getByText } = renderWithProviders(<AdBreakScreen />);
  expect(getByText('10판 달렸습니다!')).toBeTruthy();
  expect(getByText('좋아, 보고 계속하기')).toBeTruthy();
});
```

- [ ] **Step 2: Run tests and verify RED**

```powershell
npm test -- src/screens/__tests__/coreScreens.test.tsx --runInBand
```

Expected: FAIL because screens are missing.

- [ ] **Step 3: Implement screens and route files**

Implement each screen using shared components. Route files should be one-line exports:

```tsx
import { PlayerCountScreen } from '@/screens/PlayerCountScreen';
export default PlayerCountScreen;
```

Required route mapping:

- `app/player-count.tsx` -> `PlayerCountScreen`
- `app/game-mode.tsx` -> `GameModeSelectScreen`
- `app/game-list.tsx` -> `GameListScreen`
- `app/game-intro.tsx` -> `GameIntroScreen`
- `app/result.tsx` -> `ResultScreen`
- `app/ad-break.tsx` -> `AdBreakScreen`
- `app/settings.tsx` -> `SettingsScreen`

Use `router.push(...)` only after dispatching the matching state action. `PlayerCountScreen` must never render a name input.

- [ ] **Step 4: Run tests and verify GREEN**

```powershell
npm test -- src/screens/__tests__/coreScreens.test.tsx --runInBand
```

Expected: PASS.

- [ ] **Step 5: Commit core screens**

```powershell
git add app src/screens
git commit -m "feat: add core app screens"
```

---

## Task 7: Implement Luck-Based Game Screens

**Files:**
- Create: `src/screens/games/__tests__/luckGames.test.tsx`
- Create: `src/screens/games/RouletteGameScreen.tsx`
- Create: `src/screens/games/CrocodileGameScreen.tsx`
- Create: `src/screens/games/BarrelMonsterGameScreen.tsx`
- Create: `src/screens/games/BombPassGameScreen.tsx`
- Create: `app/games/roulette.tsx`
- Create: `app/games/crocodile.tsx`
- Create: `app/games/barrel-monster.tsx`
- Create: `app/games/bomb-pass.tsx`

- [ ] **Step 1: Write failing smoke tests**

Create `src/screens/games/__tests__/luckGames.test.tsx`:

```tsx
import { renderWithProviders } from '@/test/render';
import { RouletteGameScreen } from '../RouletteGameScreen';
import { CrocodileGameScreen } from '../CrocodileGameScreen';
import { BarrelMonsterGameScreen } from '../BarrelMonsterGameScreen';
import { BombPassGameScreen } from '../BombPassGameScreen';

test('roulette renders current turn and spin action', () => {
  const { getByText } = renderWithProviders(<RouletteGameScreen />);
  expect(getByText('운명의 룰렛')).toBeTruthy();
  expect(getByText('현재 차례')).toBeTruthy();
  expect(getByText('돌리기')).toBeTruthy();
});

test('crocodile renders tooth buttons and current turn', () => {
  const { getByText } = renderWithProviders(<CrocodileGameScreen />);
  expect(getByText('악어 덥석')).toBeTruthy();
  expect(getByText('현재 차례')).toBeTruthy();
});

test('barrel monster renders slots and current turn', () => {
  const { getByText } = renderWithProviders(<BarrelMonsterGameScreen />);
  expect(getByText('술통 몬스터')).toBeTruthy();
  expect(getByText('현재 차례')).toBeTruthy();
});

test('bomb pass renders current holder and pass button', () => {
  const { getByText } = renderWithProviders(<BombPassGameScreen />);
  expect(getByText('폭탄 돌리기')).toBeTruthy();
  expect(getByText('현재 보유자')).toBeTruthy();
  expect(getByText('넘기기')).toBeTruthy();
});
```

- [ ] **Step 2: Run tests and verify RED**

```powershell
npm test -- src/screens/games/__tests__/luckGames.test.tsx --runInBand
```

Expected: FAIL because game screens are missing.

- [ ] **Step 3: Implement four luck-based games**

Implement each screen with:

- `GameHeader`
- `HugeTurnDisplay`
- Original neon object built from React Native `View` shapes and text
- Large touch targets
- `finishRound` dispatch followed by `router.replace('/result')`

Game-specific logic:

- Roulette: render segment labels for every player and select a random penalty player on `돌리기`.
- Crocodile: initialize a danger tooth index and advance turn on safe teeth.
- Barrel monster: initialize a danger slot index and advance turn on safe slots.
- Bomb pass: initialize a random pass count between `players.length + 2` and `players.length * 3`; explode when remaining pass count reaches 0.

- [ ] **Step 4: Add route files**

Each route file imports and exports its screen:

```tsx
import { RouletteGameScreen } from '@/screens/games/RouletteGameScreen';
export default RouletteGameScreen;
```

- [ ] **Step 5: Run tests and verify GREEN**

```powershell
npm test -- src/screens/games/__tests__/luckGames.test.tsx --runInBand
```

Expected: PASS.

- [ ] **Step 6: Commit luck games**

```powershell
git add app/games src/screens/games
git commit -m "feat: add luck based party games"
```

---

## Task 8: Implement Card and Choice Game Screens

**Files:**
- Create: `src/screens/games/__tests__/choiceGames.test.tsx`
- Create: `src/screens/games/MissionCardGameScreen.tsx`
- Create: `src/screens/games/KingGameScreen.tsx`
- Create: `src/screens/games/BalanceGameScreen.tsx`
- Create: `src/screens/games/TruthOrPenaltyGameScreen.tsx`
- Create: `src/screens/games/FingerFoldGameScreen.tsx`
- Create: `app/games/mission-card.tsx`
- Create: `app/games/king.tsx`
- Create: `app/games/balance.tsx`
- Create: `app/games/truth-or-penalty.tsx`
- Create: `app/games/finger-fold.tsx`

- [ ] **Step 1: Write failing smoke tests**

Create tests that assert these visible labels:

```tsx
import { renderWithProviders } from '@/test/render';
import { MissionCardGameScreen } from '../MissionCardGameScreen';
import { KingGameScreen } from '../KingGameScreen';
import { BalanceGameScreen } from '../BalanceGameScreen';
import { TruthOrPenaltyGameScreen } from '../TruthOrPenaltyGameScreen';
import { FingerFoldGameScreen } from '../FingerFoldGameScreen';

test('mission card shows draw action', () => {
  const { getByText } = renderWithProviders(<MissionCardGameScreen />);
  expect(getByText('랜덤 미션 카드')).toBeTruthy();
  expect(getByText('카드 뽑기')).toBeTruthy();
});

test('king game shows king draw action', () => {
  const { getByText } = renderWithProviders(<KingGameScreen />);
  expect(getByText('왕 뽑기')).toBeTruthy();
  expect(getByText('왕 뽑기 시작')).toBeTruthy();
});

test('balance game shows A and B choices', () => {
  const { getByText } = renderWithProviders(<BalanceGameScreen />);
  expect(getByText('밸런스 소수결')).toBeTruthy();
  expect(getByText('A 선택')).toBeTruthy();
  expect(getByText('B 선택')).toBeTruthy();
});

test('truth game shows truth and penalty choices', () => {
  const { getByText } = renderWithProviders(<TruthOrPenaltyGameScreen />);
  expect(getByText('진실')).toBeTruthy();
  expect(getByText('벌칙')).toBeTruthy();
});

test('finger fold shows remaining fingers', () => {
  const { getByText } = renderWithProviders(<FingerFoldGameScreen />);
  expect(getByText('손가락 접기')).toBeTruthy();
  expect(getByText('남은 손가락')).toBeTruthy();
});
```

- [ ] **Step 2: Run tests and verify RED**

```powershell
npm test -- src/screens/games/__tests__/choiceGames.test.tsx --runInBand
```

Expected: FAIL because screens are missing.

- [ ] **Step 3: Implement card and choice games**

Implement game-specific flows:

- Mission card: flip card, resolve `current`, `left`, `right`, `pick`, `exempt`, `redraw`, and `rockPaperScissors`.
- King: draw king, show command cards, resolve command target.
- Balance: gather one A/B choice per participant, resolve minority or tie with `resolveBalanceTarget`.
- Truth or penalty: show intensity selector, truth question, answer refusal button, and immediate penalty path.
- Finger fold: start every player at 5, decrement selected players, finish when one reaches 0.

All screens must keep participant labels numbered only.

- [ ] **Step 4: Add route files**

Create one route export file per screen under `app/games`.

- [ ] **Step 5: Run tests and verify GREEN**

```powershell
npm test -- src/screens/games/__tests__/choiceGames.test.tsx --runInBand
```

Expected: PASS.

- [ ] **Step 6: Commit choice games**

```powershell
git add app/games src/screens/games
git commit -m "feat: add card and choice party games"
```

---

## Task 9: Implement Reaction Touch Game

**Files:**
- Create: `src/screens/games/__tests__/reactionGame.test.tsx`
- Create: `src/screens/games/ReactionGameScreen.tsx`
- Create: `app/games/reaction-touch.tsx`

- [ ] **Step 1: Write failing reaction smoke test**

Create:

```tsx
import { renderWithProviders } from '@/test/render';
import { ReactionGameScreen } from '../ReactionGameScreen';

test('reaction game renders large participant buttons and wait state', () => {
  const { getByText } = renderWithProviders(<ReactionGameScreen />);
  expect(getByText('반응속도 터치')).toBeTruthy();
  expect(getByText('아직!')).toBeTruthy();
  expect(getByText('1번')).toBeTruthy();
  expect(getByText('2번')).toBeTruthy();
});
```

- [ ] **Step 2: Run tests and verify RED**

```powershell
npm test -- src/screens/games/__tests__/reactionGame.test.tsx --runInBand
```

Expected: FAIL because the screen is missing.

- [ ] **Step 3: Implement reaction screen**

Implement:

- `아직!` state on mount.
- Random delay before `지금!`.
- Large participant buttons in a responsive grid.
- Early tap disqualification.
- Late target selection after all valid taps or after 3 seconds.
- No banner ad in this screen.

- [ ] **Step 4: Add route file**

Create `app/games/reaction-touch.tsx`:

```tsx
import { ReactionGameScreen } from '@/screens/games/ReactionGameScreen';
export default ReactionGameScreen;
```

- [ ] **Step 5: Run tests and verify GREEN**

```powershell
npm test -- src/screens/games/__tests__/reactionGame.test.tsx --runInBand
```

Expected: PASS.

- [ ] **Step 6: Commit reaction game**

```powershell
git add app/games/reaction-touch.tsx src/screens/games
git commit -m "feat: add reaction touch game"
```

---

## Task 10: Wire Next-Round and Mock Ad Flow

**Files:**
- Create: `src/services/__tests__/adService.test.ts`
- Create: `src/services/adService.ts`
- Modify: `src/screens/ResultScreen.tsx`
- Modify: `src/screens/AdBreakScreen.tsx`
- Modify: `src/screens/GameIntroScreen.tsx`

- [ ] **Step 1: Write failing ad service tests**

Create:

```ts
import { canShowBannerOnRoute, getPostAdDestination } from '../adService';

test('allows banner only on non-game routes listed in the spec', () => {
  expect(canShowBannerOnRoute('/player-count')).toBe(true);
  expect(canShowBannerOnRoute('/game-mode')).toBe(true);
  expect(canShowBannerOnRoute('/game-list')).toBe(true);
  expect(canShowBannerOnRoute('/result')).toBe(true);
  expect(canShowBannerOnRoute('/games/crocodile')).toBe(false);
  expect(canShowBannerOnRoute('/games/reaction-touch')).toBe(false);
});

test('returns correct post-ad destination by game mode', () => {
  expect(getPostAdDestination('random')).toBe('/game-intro');
  expect(getPostAdDestination('manual')).toBe('/game-list');
});
```

- [ ] **Step 2: Run tests and verify RED**

```powershell
npm test -- src/services/__tests__/adService.test.ts --runInBand
```

Expected: FAIL because `adService.ts` does not exist.

- [ ] **Step 3: Implement ad service and connect result flow**

Create:

```ts
import { GameMode } from '@/store/gameStore';

const BANNER_ROUTES = new Set(['/player-count', '/game-mode', '/game-list', '/result', '/settings']);

export function canShowBannerOnRoute(route: string): boolean {
  return BANNER_ROUTES.has(route);
}

export function getPostAdDestination(mode: GameMode | null): '/game-intro' | '/game-list' {
  return mode === 'random' ? '/game-intro' : '/game-list';
}
```

Wire:

- Result `다음 판` routes to `/ad-break` if `shouldShowAdAfterRound` is true.
- Otherwise random mode chooses a new random game, dispatches `selectGame`, and routes to `/game-intro`.
- Otherwise manual mode routes to `/game-intro` for same-game repeat and keeps a `게임 다시 선택` button.
- Ad break button shows a short mock loading state, dispatches `clearAdFlag`, then routes using `getPostAdDestination`.

- [ ] **Step 4: Run tests and verify GREEN**

```powershell
npm test -- src/services/__tests__/adService.test.ts --runInBand
```

Expected: PASS.

- [ ] **Step 5: Commit ad flow**

```powershell
git add src/services src/screens
git commit -m "feat: add round transition and mock ad flow"
```

---

## Task 11: Add Haptics, Sound Toggles, and Settings Behavior

**Files:**
- Create: `src/services/hapticsService.ts`
- Modify: `src/screens/SettingsScreen.tsx`
- Modify: `src/screens/games/BombPassGameScreen.tsx`
- Modify: `src/screens/games/BarrelMonsterGameScreen.tsx`
- Modify: `src/screens/games/CrocodileGameScreen.tsx`

- [ ] **Step 1: Write failing haptics adapter test**

Create `src/services/__tests__/hapticsService.test.ts`:

```ts
import { shouldTriggerHaptic } from '../hapticsService';

test('haptics only trigger when enabled', () => {
  expect(shouldTriggerHaptic(true)).toBe(true);
  expect(shouldTriggerHaptic(false)).toBe(false);
});
```

- [ ] **Step 2: Run test and verify RED**

```powershell
npm test -- src/services/__tests__/hapticsService.test.ts --runInBand
```

Expected: FAIL because service file is missing.

- [ ] **Step 3: Implement haptics adapter**

Create:

```ts
import * as Haptics from 'expo-haptics';

export function shouldTriggerHaptic(enabled: boolean): boolean {
  return enabled;
}

export async function triggerImpact(enabled: boolean) {
  if (!shouldTriggerHaptic(enabled)) return;
  await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
}

export async function triggerWarning(enabled: boolean) {
  if (!shouldTriggerHaptic(enabled)) return;
  await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
}
```

Connect explosion, monster pop, and mouth-close moments to `triggerWarning(state.vibrationEnabled)`.

- [ ] **Step 4: Run tests and typecheck**

```powershell
npm test -- src/services/__tests__/hapticsService.test.ts --runInBand
npm run typecheck
```

Expected: PASS and typecheck succeeds.

- [ ] **Step 5: Commit settings and haptics**

```powershell
git add src/services src/screens
git commit -m "feat: add settings controlled haptics"
```

---

## Task 12: Final Verification and Local Run

**Files:**
- Modify only files needed to fix test, type, or runtime issues discovered in this task.

- [ ] **Step 1: Run full automated verification**

Run:

```powershell
npm test -- --runInBand
npm run typecheck
```

Expected: all tests pass and TypeScript reports no errors.

- [ ] **Step 2: Start Expo dev server**

Run:

```powershell
npm start
```

Expected: Expo starts and prints a local URL/QR code. Keep the server running for user testing.

- [ ] **Step 3: Browser or simulator smoke path**

Use the available browser/simulator path to verify:

1. Age notice appears.
2. `몇 명이서 할까요?` appears.
3. Selecting `4명` creates numbered participants.
4. Random mode reaches a game intro.
5. Game intro starts on tap.
6. A game can finish and show `벌칙 대상` with a large numbered result.
7. Result scoreboard increments.
8. Game menu can return to participant count selection.

- [ ] **Step 4: Fix verification failures with TDD**

For any behavioral failure, write or extend a failing test first, rerun it to confirm RED, implement the fix, and rerun full verification.

- [ ] **Step 5: Commit final fixes**

```powershell
git status --short
git add .
git commit -m "chore: verify party penalty app"
```

Expected: final commit contains only verification fixes if needed.

---

## Plan Self-Review

- Spec coverage: The plan covers Expo scaffold, numbered-only participants, all required screens, all 10 games, intro screens, result scoreboard, mock ad flow every 10 rounds, settings, safety copy, internal data, and no-server operation.
- TDD coverage: Core logic, data integrity, store behavior, shared components, screen smoke tests, ad service, and haptics adapter all start with failing tests.
- Scope: Real ad SDK, real in-app purchases, backend APIs, accounts, and named participants remain outside the initial version.
- Ambiguity resolved: Mission card exemption/redraw, reaction late handling, king command resolution, and manual/random post-ad routing are specified explicitly.
