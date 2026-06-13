# Party Penalty Game App Design

## Goal

Build a mobile-first casual party mini-game app for drinking parties, MTs, and friend gatherings where users select only participant count, play fast random penalty games, and clearly see whose turn it is and who receives the penalty.

The app does not force alcohol consumption. All copy frames the outcome as a penalty target, with explicit guidance that penalties can be replaced with drinks, water, or missions. The first run shows a 19+ and overdrinking caution notice.

## Confirmed Decisions

- Platform: Expo React Native with TypeScript.
- Visual direction: neon party style with high contrast for dark venues.
- Data model: participants are always numbered `1번`, `2번`, `3번` and never named.
- App behavior: no server API; all game data, cards, questions, and descriptions are internal constants or JSON-like data.
- Monetization structure: ad and paid pack extension points are included, with explicit local mock implementations for the initial version.
- Ads: no banner during touch-critical game screens; video ad only after a result/ad break flow every 10 completed rounds.

## UX Principles

- The first actionable screen after the age notice asks `몇 명이서 할까요?`.
- The app never includes a participant name input screen.
- Current turn is always shown in very large text on active game screens.
- Result screens show `벌칙 대상` and the target number as the largest visual element.
- All game intro screens use short Korean instructions and start on whole-screen tap.
- Game screens always expose a top-right menu that can return to participant count selection.
- Copy must avoid forced drinking, one-shot, coercive alcohol language, or overdrinking encouragement.

## Screen Flow

1. `AgeNoticeScreen`
2. `PlayerCountScreen`
3. `GameModeSelectScreen`
4. `GameListScreen` when manual mode is selected
5. `GameIntroScreen`
6. Game screen for the selected game
7. `ResultScreen`
8. `AdBreakScreen` after eligible 10-round intervals
9. Next game intro, game selection, or participant count selection

## Screens

### AgeNoticeScreen

Shows:

```text
이 앱은 벌칙 대상을 정하는 파티 게임입니다.
과음은 피하고, 음료나 미션으로 대체해서 즐겨주세요.
미성년자는 이용할 수 없습니다.
```

The user acknowledges the notice before continuing.

### PlayerCountScreen

Title:

```text
몇 명이서 할까요?
```

Buttons:

```text
[2명] [3명] [4명]
[5명] [6명] [7명]
[8명] [9명] [10명]
```

Footer:

```text
선택한 순서대로 1번, 2번, 3번 참가자가 됩니다.
```

Selecting a count creates `players` as a number array from `1` through `selectedPlayerCount` and resets all game session counts.

### GameModeSelectScreen

Title:

```text
게임을 어떻게 할까요?
```

Options:

- `랜덤 게임 선택`: `앱이 매 판 게임을 골라줘요.`
- `게임 직접 선택`: `하고 싶은 게임을 직접 고를 수 있어요.`

### GameListScreen

Manual game list:

1. 운명의 룰렛
2. 악어 덥석
3. 술통 몬스터
4. 폭탄 돌리기
5. 랜덤 미션 카드
6. 반응속도 터치
7. 왕 뽑기
8. 밸런스 소수결
9. 진실 혹은 벌칙
10. 손가락 접기

### GameIntroScreen

Every game starts with this screen. The whole screen is tappable. There is no required start button.

Common structure:

- Game name
- Short Korean description
- `화면을 터치하면 시작합니다.`

### Game Screens

Common top region:

- Current game name
- Current turn, shown large
- Next turn
- Top-right menu button

Example:

```text
현재 차례: 3번
다음 차례: 4번
```

### Game Menu

Menu actions:

1. 참가자 수 다시 선택
2. 게임 다시 선택
3. 현재 게임 설명 다시 보기
4. 이번 게임 다시 시작
5. 메인으로 이동
6. 닫기

Participant reset confirmation:

```text
참가자 수를 다시 선택할까요?
현재 진행 중인 게임은 종료됩니다.

[아니요] [다시 선택]
```

Game reselect confirmation:

```text
게임을 다시 선택할까요?
참가자 수는 그대로 유지됩니다.

[아니요] [게임 선택]
```

### ResultScreen

Main display:

```text
벌칙 대상
3번
```

Bottom buttons:

```text
[다음 판]
[게임 다시 선택]
[참가자 수 다시 선택]
```

Also shows session penalty counts:

```text
1번: 1회
2번: 0회
3번: 2회
4번: 1회
```

### AdBreakScreen

Friendly variant:

```text
10판 달렸습니다!

게임 흐름 끊기지 않게
짧은 광고 한 번만 보고 바로 이어갈게요.

[좋아, 보고 계속하기]
```

This screen appears only after a result screen and only when the user chooses to continue. The initial implementation uses a local mock ad service that shows a short in-app waiting state instead of loading a network ad.

### SettingsScreen

Includes:

- Effect sound ON/OFF
- Vibration ON/OFF
- Ad removal purchase mock area
- Penalty label setting: `벌칙`, `음료 벌칙`, `미션 벌칙`
- Overdrinking caution display
- Usage guide

The settings screen is reachable from the main/menu area and does not interrupt active gameplay.

## Game Intro Copy

### 운명의 룰렛

```text
룰렛을 돌려 벌칙 대상을 정해요.
멈춘 곳의 참가자가 당첨입니다.

화면을 터치하면 시작합니다.
```

### 악어 덥석

```text
차례대로 이빨을 하나씩 눌러요.
악어 입이 닫히면 벌칙 대상입니다.

화면을 터치하면 시작합니다.
```

### 술통 몬스터

```text
차례대로 통에 칼을 꽂아요.
몬스터가 튀어나오면 벌칙 대상입니다.

화면을 터치하면 시작합니다.
```

### 폭탄 돌리기

```text
차례대로 폭탄을 넘겨요.
터지는 순간 들고 있던 사람이 벌칙 대상입니다.

화면을 터치하면 시작합니다.
```

### 랜덤 미션 카드

```text
카드를 한 장 뽑아요.
나온 카드의 지시에 따라 벌칙자가 정해집니다.

화면을 터치하면 시작합니다.
```

### 반응속도 터치

```text
지금!이 나오면 빠르게 터치하세요.
가장 늦거나 실수한 사람이 벌칙 대상입니다.

화면을 터치하면 시작합니다.
```

### 왕 뽑기

```text
참가자 중 한 명이 왕이 됩니다.
왕의 선택으로 벌칙자가 정해집니다.

화면을 터치하면 시작합니다.
```

### 밸런스 소수결

```text
두 가지 중 하나를 선택해요.
소수 선택을 한 사람이 벌칙 대상입니다.

화면을 터치하면 시작합니다.
```

### 진실 혹은 벌칙

```text
질문에 답하거나 벌칙을 선택해요.
선택에 따라 벌칙자가 정해집니다.

화면을 터치하면 시작합니다.
```

### 손가락 접기

```text
질문에 해당하면 손가락을 접어요.
먼저 다 접은 사람이 벌칙 대상입니다.

화면을 터치하면 시작합니다.
```

## Game Behavior

### 운명의 룰렛

- Displays a roulette segmented by participant count.
- Each segment is labeled with a participant number.
- Spin animation ends on a random participant.
- The stopped participant is the penalty target.

### 악어 덥석

- Displays an original cute open-mouth creature with teeth.
- A random danger tooth is selected at game start.
- Current participant taps one available tooth.
- Safe tooth advances the turn.
- Danger tooth closes the mouth and ends the round with the current participant as target.

### 술통 몬스터

- Displays an original barrel or box object with slots.
- A random danger slot is selected at game start.
- Current participant chooses one available slot.
- Safe slot advances the turn.
- Danger slot pops a cute monster and ends the round with the current participant as target.

### 폭탄 돌리기

- Displays a bomb or party timer object.
- Current holder number is shown very large.
- Pressing the pass button moves to the next participant.
- A random pass count determines when it explodes.
- Explosion ends the round with the holder as target.
- Vibration and shake effects run only when enabled.

### 랜덤 미션 카드

- Shows a card back.
- Tapping flips the card.
- Card data is internal.
- Supported card actions:
  - Current turn is target
  - Left participant is target
  - Right participant is target
  - Pick one participant
  - Exempt this round
  - Draw again
  - Everyone plays rock-paper-scissors
- `한 명 지목하기` opens participant number buttons from `1번` through the last participant; tapping a number finishes the round with that participant as target.
- `이번 판 면제` marks the current participant safe, advances to the next participant, and draws another card.
- `다시 뽑기` immediately returns to the card back without changing turn.
- `전원 가위바위보` shows participant number buttons after the group resolves the mini challenge; tapping the losing participant finishes the round.

### 반응속도 터치

- Displays large buttons for each participant number.
- State starts as `아직!`.
- After a random delay, state changes to `지금!`.
- Tapping before `지금!` disqualifies that participant.
- After all non-disqualified participants tap, the latest valid tapper is target.
- If 3 seconds pass after `지금!`, any participant who has not tapped is treated as late; one late participant is selected as the target.
- If disqualifications exist, the first disqualified participant becomes target.

### 왕 뽑기

- Randomly selects one king.
- Shows king number very large.
- Shows 2 to 3 command cards.
- Command examples:
  - 한 명 지목
  - 왼쪽 참가자 벌칙
  - 오른쪽 참가자 벌칙
  - 왕 제외 랜덤 한 명
  - 왕과 대결해서 진 사람
- `한 명 지목` opens participant number buttons; tapping a number finishes the round.
- `왼쪽 참가자 벌칙` and `오른쪽 참가자 벌칙` resolve from the king's number using wrapped participant order.
- `왕 제외 랜덤 한 명` selects from all participants except the king.
- `왕과 대결해서 진 사람` opens buttons for `왕이 졌어요` and `상대가 졌어요`; if the opponent lost, the king selects the opponent number.

### 밸런스 소수결

- Shows two choices.
- Participants choose A or B in turn.
- After all choices, the minority group becomes candidates.
- If the minority group has multiple participants, one is chosen randomly.
- If tied, one participant is chosen randomly from everyone.
- Question data is internal.

### 진실 혹은 벌칙

- Shows current participant very large.
- Shows `진실` and `벌칙` choices.
- Truth shows a question.
- Refusing the answer ends the round with current participant as target.
- Choosing penalty immediately ends the round with current participant as target.
- Question intensity options: `순한맛`, `보통맛`, `매운맛`.
- Questions avoid sexually explicit, coercive, or excessively unpleasant content.

### 손가락 접기

- Starts each participant with 5 fingers.
- Shows one question at a time.
- Participant buttons reduce their finger count by 1 when tapped.
- First participant to reach 0 becomes target.

## State Model

Global state contains:

```ts
type GameMode = 'random' | 'manual';

type AppState = {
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
  penaltyLabel: '벌칙' | '음료 벌칙' | '미션 벌칙';
};
```

Rules:

- Valid participant counts are 2 through 10.
- Selecting participant count resets `players`, `currentPlayerIndex`, `currentGame`, `gameMode`, `completedRoundCount`, `penaltyCounts`, and ad flags.
- Reselecting only a game keeps participant count and penalty counts.
- Finishing a game increments `completedRoundCount` by 1.
- Finishing a game increments the target participant's penalty count by 1.
- `shouldShowAdAfterRound` is true only when the new completed round count is a multiple of 10 and greater than 3.
- Current turn wraps around from the last participant to the first participant.

## Data Files

### `data/games.ts`

Stores game IDs, names, descriptions, route keys, and ad/banner eligibility metadata.

### `data/missionCards.ts`

Stores mission card definitions and action types.

### `data/questions.ts`

Stores balance questions, truth questions by intensity, and finger-fold questions.

### `data/kingCommands.ts`

Stores king command card definitions and action types.

## Services

### `services/gameEngine.ts`

Pure functions for:

- Creating participants
- Formatting participant labels
- Getting next/previous participant
- Choosing random participants
- Finishing rounds
- Calculating ad eligibility
- Resolving mission card targets
- Resolving balance minority results

### `services/adService.ts`

Adapter for:

- Banner mock visibility rules
- Rewarded/video ad mock flow
- Future ad SDK integration

### `services/hapticsService.ts`

Adapter for vibration calls so game logic does not depend directly on platform APIs.

## Components

- `ParticipantBadge`: renders `3번` style labels.
- `HugeTurnDisplay`: large current turn display.
- `GameHeader`: current game name, current turn, next turn, menu button.
- `GameMenu`: shared in-game menu and confirmation modals.
- `AdBannerMock`: shown only on allowed screens.
- `PenaltyScoreboard`: cumulative penalty counts.
- `PrimaryActionButton`: large high-contrast command button.
- `NeonPanel`: reusable high-contrast surface.

## Visual Direction

Use the chosen neon party direction:

- Dark base background.
- High-contrast text.
- Bright accent colors such as coral red, mint, and yellow.
- Large touch targets.
- Short Korean labels.
- Casual original objects: monster, roulette, card, bomb, barrel, crocodile-like creature.
- Do not make the app look strongly alcohol-themed.

## Ad Policy

Banner ads may appear only on:

- Participant count screen
- Game mode select screen
- Manual game list screen
- Result screen bottom
- Settings screen

Banner ads do not appear on touch-critical game screens, including crocodile, barrel monster, and reaction touch.

Video ads:

- Appear once after each 10 completed rounds.
- Never appear within the first 3 rounds.
- Never appear suddenly during active gameplay.
- Always show `AdBreakScreen` first.
- Run only after the user presses the continue button.
- After the mock video ad flow ends, the next destination depends on mode:
  - Random mode: choose next random game and show intro.
  - Manual mode: allow same-game repeat or game selection.

## Testing Strategy

Use TDD for logic and focused screen behavior.

Pure logic tests cover:

- Participant creation from count.
- Participant label formatting.
- Next and previous participant wrapping.
- State reset on participant count selection.
- Round completion count increment.
- Penalty count increment.
- 10-round ad flag.
- Manual game reselect preserving penalty counts.
- Random game selection returning valid game IDs.
- Mission card target resolution.
- Balance minority and tie resolution.
- Danger tooth/slot hit behavior.
- Bomb pass-count explosion behavior.
- Finger count reaching 0.

Screen smoke tests cover:

- Age notice safety copy.
- Participant count grid.
- Game mode select options.
- Game intro copy for all games.
- Result screen target number and scoreboard.
- Ad break copy and continue button.

## Out of Scope for Initial Version

- Real ad SDK integration.
- Real in-app purchase integration.
- Backend APIs.
- User accounts.
- Participant names.
- Network-synced multiplayer.
