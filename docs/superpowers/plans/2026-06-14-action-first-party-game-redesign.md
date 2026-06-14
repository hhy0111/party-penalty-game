# Action-First Party Game Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Convert the highest-impact party games from text/button-driven screens into object-first tactile mini-games, and produce the matching action-state image prompt file.

**Architecture:** Add a reusable `ActionStage` layer on top of the existing `GameStage` visuals. Migrate the four most physical toy games first: 술통 몬스터, 악어 덥석, 운명의 룰렛, 폭탄 돌리기. Keep existing game state, ads, result flow, and safety copy unchanged.

**Tech Stack:** Expo React Native, TypeScript, React Native `Animated`, `Pressable`, existing Jest and React Native Testing Library setup.

---

## Scope

This plan implements the first execution slice from the approved design:

1. Core action-stage components.
2. 술통 몬스터 direct barrel-slot interaction.
3. 악어 덥석 direct tooth interaction.
4. 운명의 룰렛 direct wheel interaction.
5. 폭탄 돌리기 direct bomb-object interaction.
6. Separate image prompt file for action-state sprite regeneration.

The remaining six games are intentionally left for a follow-up plan after the object-stage pattern is proven on these four games.

## File Structure

- Create `src/components/action/ActionStage.tsx`
  - Owns reusable object-first game stage wrappers and hit zones.
  - Exports `ActionStage`, `ActionHitZone`, `ActionFeedbackBadge`, and `ActionHint`.

- Create `src/components/action/__tests__/ActionStage.test.tsx`
  - Verifies hit zones press correctly, disabled zones ignore presses, and helper labels render.

- Modify `src/screens/games/BarrelMonsterGameScreen.tsx`
  - Replace text slot grid with visual barrel, hole hit zones, inserted knives, and feedback state.

- Modify `src/screens/games/CrocodileGameScreen.tsx`
  - Replace text tooth buttons with an open mouth, direct tooth hit zones, pressed tooth states, and snap feedback.

- Modify `src/screens/games/RouletteGameScreen.tsx`
  - Replace the bottom spin button with a tappable wheel object and direct wheel hit zone.

- Modify `src/screens/games/BombPassGameScreen.tsx`
  - Replace the bottom pass button with a tappable bomb object and warning/pulse state.

- Modify `src/screens/games/__tests__/luckGames.test.tsx`
  - Update tests from text-button assertions to object hit-zone assertions.

- Create `docs/action-state-image-prompts.md`
  - New prompt file only for regenerated action-state sprites and FX.

---

## Task 1: Add Core Action Stage Components

**Files:**
- Create: `src/components/action/ActionStage.tsx`
- Create: `src/components/action/__tests__/ActionStage.test.tsx`

- [ ] **Step 1: Write the failing component tests**

Create `src/components/action/__tests__/ActionStage.test.tsx`:

```tsx
import { expect, jest, test } from '@jest/globals';
import { fireEvent, render } from '@testing-library/react-native';
import { Text } from 'react-native';
import { ActionFeedbackBadge, ActionHint, ActionHitZone, ActionStage } from '../ActionStage';

test('ActionStage renders a named object stage', () => {
  const { getByTestId, getByText } = render(
    <ActionStage testID="action-stage-test" variant="barrel" feedback="idle">
      <Text>중앙 오브젝트</Text>
    </ActionStage>,
  );

  expect(getByTestId('action-stage-test')).toBeTruthy();
  expect(getByText('중앙 오브젝트')).toBeTruthy();
});

test('ActionHitZone calls onPress when enabled', () => {
  const onPress = jest.fn();
  const { getByTestId } = render(
    <ActionHitZone testID="barrel-slot-1" accessibilityLabel="1번 홈" onPress={onPress}>
      <Text>홈</Text>
    </ActionHitZone>,
  );

  fireEvent.press(getByTestId('barrel-slot-1'));

  expect(onPress).toHaveBeenCalledTimes(1);
});

test('ActionHitZone ignores presses while disabled', () => {
  const onPress = jest.fn();
  const { getByTestId } = render(
    <ActionHitZone testID="barrel-slot-1" accessibilityLabel="1번 홈" disabled onPress={onPress}>
      <Text>홈</Text>
    </ActionHitZone>,
  );

  fireEvent.press(getByTestId('barrel-slot-1'));

  expect(onPress).not.toHaveBeenCalled();
});

test('ActionFeedbackBadge and ActionHint render short Korean feedback', () => {
  const { getByText } = render(
    <>
      <ActionFeedbackBadge tone="safe" label="안전!" />
      <ActionHint currentPlayer={3}>홈을 하나 골라주세요</ActionHint>
    </>,
  );

  expect(getByText('안전!')).toBeTruthy();
  expect(getByText('3번, 홈을 하나 골라주세요')).toBeTruthy();
});
```

- [ ] **Step 2: Run the focused component test and verify it fails**

Run:

```bash
npm test -- --runInBand src/components/action/__tests__/ActionStage.test.tsx
```

Expected: FAIL because `../ActionStage` does not exist.

- [ ] **Step 3: Implement `ActionStage.tsx`**

Create `src/components/action/ActionStage.tsx`:

```tsx
import { type PropsWithChildren, type ReactNode } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { GameStage, type GameStageVariant } from '@/components/GameStage';
import { colors, radius, spacing } from '@/theme/theme';

export type ActionFeedback = 'idle' | 'safe' | 'danger' | 'active';

type ActionStageProps = PropsWithChildren<{
  testID: string;
  variant: GameStageVariant;
  feedback?: ActionFeedback;
  style?: StyleProp<ViewStyle>;
  contentStyle?: StyleProp<ViewStyle>;
}>;

type ActionHitZoneProps = PropsWithChildren<{
  testID: string;
  accessibilityLabel: string;
  disabled?: boolean;
  onPress: () => void;
  style?: StyleProp<ViewStyle>;
}>;

type ActionFeedbackBadgeProps = {
  tone: 'safe' | 'danger' | 'info';
  label: string;
};

type ActionHintProps = {
  currentPlayer: number;
  children: ReactNode;
};

const feedbackColors: Record<ActionFeedback, string> = {
  idle: 'rgba(255,255,255,0.08)',
  safe: 'rgba(32,208,182,0.22)',
  danger: 'rgba(255,54,95,0.24)',
  active: 'rgba(255,220,94,0.18)',
};

const badgeColors: Record<ActionFeedbackBadgeProps['tone'], string> = {
  safe: colors.mint,
  danger: colors.danger,
  info: colors.yellow,
};

export function ActionStage({
  testID,
  variant,
  feedback = 'idle',
  style,
  contentStyle,
  children,
}: ActionStageProps) {
  return (
    <GameStage
      variant={variant}
      active={feedback !== 'idle'}
      style={[styles.stage, style]}
      contentStyle={[styles.stageContent, contentStyle]}
    >
      <View testID={testID} style={[styles.surface, { borderColor: feedbackColors[feedback] }]}>
        {children}
      </View>
    </GameStage>
  );
}

export function ActionHitZone({
  testID,
  accessibilityLabel,
  disabled = false,
  onPress,
  style,
  children,
}: ActionHitZoneProps) {
  return (
    <Pressable
      accessibilityLabel={accessibilityLabel}
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      testID={testID}
      style={({ pressed }) => [
        styles.hitZone,
        style,
        disabled ? styles.disabledHitZone : null,
        pressed && !disabled ? styles.pressedHitZone : null,
      ]}
    >
      {children}
    </Pressable>
  );
}

export function ActionFeedbackBadge({ tone, label }: ActionFeedbackBadgeProps) {
  return (
    <View style={[styles.badge, { backgroundColor: badgeColors[tone] }]}>
      <Text style={styles.badgeText}>{label}</Text>
    </View>
  );
}

export function ActionHint({ currentPlayer, children }: ActionHintProps) {
  return (
    <Text style={styles.hint}>{`${currentPlayer}번, ${children}`}</Text>
  );
}

const styles = StyleSheet.create({
  stage: {
    minHeight: 320,
  },
  stageContent: {
    flex: 1,
  },
  surface: {
    flex: 1,
    minHeight: 320,
    position: 'relative',
    overflow: 'hidden',
    borderWidth: 2,
    borderRadius: radius.lg,
    backgroundColor: 'rgba(9,12,24,0.58)',
  },
  hitZone: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressedHitZone: {
    opacity: 0.72,
    transform: [{ scale: 0.96 }],
  },
  disabledHitZone: {
    opacity: 0.48,
  },
  badge: {
    alignSelf: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.md,
  },
  badgeText: {
    color: colors.background,
    fontSize: 15,
    fontWeight: '900',
    letterSpacing: 0,
    textAlign: 'center',
  },
  hint: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '900',
    letterSpacing: 0,
    textAlign: 'center',
  },
});
```

- [ ] **Step 4: Run the focused component test and verify it passes**

Run:

```bash
npm test -- --runInBand src/components/action/__tests__/ActionStage.test.tsx
```

Expected: PASS.

- [ ] **Step 5: Run typecheck**

Run:

```bash
npm run typecheck
```

Expected: PASS.

- [ ] **Step 6: Commit**

```bash
git add src/components/action/ActionStage.tsx src/components/action/__tests__/ActionStage.test.tsx
git commit -m "feat: add action game stage primitives"
```

---

## Task 2: Migrate 술통 몬스터 To Direct Barrel Slots

**Files:**
- Modify: `src/screens/games/BarrelMonsterGameScreen.tsx`
- Modify: `src/screens/games/__tests__/luckGames.test.tsx`

- [ ] **Step 1: Replace barrel tests with action-object assertions**

In `src/screens/games/__tests__/luckGames.test.tsx`, update the barrel render and finish tests to use stable object IDs:

```tsx
test('barrel monster renders direct barrel slot hit zones', async () => {
  const { getByTestId, getByText, queryByText } = renderWithSeededState(<BarrelMonsterGameScreen />);

  await waitFor(() => expect(getByText('술통 몬스터')).toBeTruthy());
  expect(getByText('현재 차례')).toBeTruthy();
  expect(getByTestId('action-stage-barrel')).toBeTruthy();
  expect(getByTestId('barrel-body')).toBeTruthy();
  expect(getByTestId('barrel-slot-1')).toBeTruthy();
  expect(getByTestId('barrel-slot-10')).toBeTruthy();
  expect(queryByText('슬롯 1')).toBeNull();
});

test('barrel monster danger slot inserts knife and finishes the round', async () => {
  let latestState: GameState | null = null;
  const { getByTestId } = renderWithSeededState(
    <>
      <BarrelMonsterGameScreen />
      <StateCapture onState={(state) => {
        latestState = state;
      }}
      />
    </>,
  );

  await waitFor(() => expect(getByTestId('barrel-slot-1')).toBeTruthy());
  fireEvent.press(getByTestId('barrel-slot-1'));

  expect(getByTestId('barrel-knife-1')).toBeTruthy();
  expect(getByTestId('barrel-monster-pop')).toBeTruthy();
  expect(triggerWarningMock).toHaveBeenCalledWith(true);
  expect(router.replace).toHaveBeenCalledWith('/result');
  await waitFor(() => expectFinishedRoundState(latestState, 1));
});

test('safe barrel slot advances turn and keeps inserted knife visible', async () => {
  let latestState: GameState | null = null;
  const { getByTestId } = renderWithSeededState(
    <>
      <BarrelMonsterGameScreen />
      <StateCapture onState={(state) => {
        latestState = state;
      }}
      />
    </>,
  );

  await waitFor(() => expect(getByTestId('barrel-slot-2')).toBeTruthy());
  fireEvent.press(getByTestId('barrel-slot-2'));

  expect(getByTestId('barrel-knife-2')).toBeTruthy();
  expect(triggerWarningMock).not.toHaveBeenCalled();
  expect(router.replace).not.toHaveBeenCalled();
  await waitFor(() => expect(latestState).toMatchObject({ currentPlayerIndex: 1 }));
});
```

Also update the existing vibration test to press `getByTestId('barrel-slot-1')` instead of `getByText('슬롯 1')`.

- [ ] **Step 2: Run the focused luck tests and verify they fail**

Run:

```bash
npm test -- --runInBand src/screens/games/__tests__/luckGames.test.tsx
```

Expected: FAIL because `action-stage-barrel`, `barrel-body`, and `barrel-slot-*` do not exist.

- [ ] **Step 3: Implement the visual barrel interaction**

In `src/screens/games/BarrelMonsterGameScreen.tsx`:

1. Replace the `Pressable` import with action components:

```tsx
import { StyleSheet, Text, View } from 'react-native';
import { ActionFeedbackBadge, ActionHint, ActionHitZone, ActionStage, type ActionFeedback } from '@/components/action/ActionStage';
```

2. Add feedback state:

```tsx
const [feedback, setFeedback] = useState<ActionFeedback>('idle');
const [dangerRevealed, setDangerRevealed] = useState(false);
```

3. Reset feedback in `restartGame`:

```tsx
const restartGame = () => {
  setDangerSlot(createDangerSlot());
  setUsedSlots([]);
  setFeedback('idle');
  setDangerRevealed(false);
};
```

4. Replace `pressSlot` with guarded object feedback:

```tsx
const pressSlot = (slotIndex: number) => {
  if (usedSlots.includes(slotIndex) || feedback === 'danger') {
    return;
  }

  setUsedSlots((current) => [...current, slotIndex]);

  if (slotIndex === dangerSlot) {
    setFeedback('danger');
    setDangerRevealed(true);
    void triggerWarning(state.vibrationEnabled);
    dispatch({ type: 'finishRound', penaltyPlayer: currentPlayer });
    router.replace('/result');
    return;
  }

  setFeedback('safe');
  dispatch({ type: 'advanceTurn' });
};
```

5. Replace the existing `<GameStage>` contents with:

```tsx
<ActionStage testID="action-stage-barrel" variant="barrel" feedback={feedback} style={styles.visualStage}>
  <ActionHint currentPlayer={currentPlayer}>통의 홈을 하나 골라주세요</ActionHint>
  <View testID="barrel-body" style={styles.barrelToy}>
    <View style={styles.barrelLid} />
    <Text style={styles.barrelFace}>{dangerRevealed ? '^O^' : 'O_O'}</Text>
    {dangerRevealed ? (
      <View testID="barrel-monster-pop" style={styles.monsterPop}>
        <Text style={styles.monsterText}>POP!</Text>
      </View>
    ) : null}
    {Array.from({ length: SLOT_COUNT }).map((_, index) => {
      const used = usedSlots.includes(index);
      return (
        <ActionHitZone
          key={index}
          accessibilityLabel={`${index + 1}번 홈`}
          disabled={used}
          onPress={() => pressSlot(index)}
          style={[styles.barrelSlot, barrelSlotPositions[index]]}
          testID={`barrel-slot-${index + 1}`}
        >
          {used ? <View testID={`barrel-knife-${index + 1}`} style={styles.knife} /> : null}
        </ActionHitZone>
      );
    })}
  </View>
  {feedback === 'safe' ? <ActionFeedbackBadge tone="safe" label="쏙!" /> : null}
  {feedback === 'danger' ? <ActionFeedbackBadge tone="danger" label="몬스터 등장!" /> : null}
</ActionStage>
```

6. Add these constants above `StyleSheet.create`:

```tsx
const barrelSlotPositions = [
  { left: '13%', top: '30%', transform: [{ rotate: '-16deg' }] },
  { right: '13%', top: '30%', transform: [{ rotate: '16deg' }] },
  { left: '9%', top: '47%', transform: [{ rotate: '-6deg' }] },
  { right: '9%', top: '47%', transform: [{ rotate: '6deg' }] },
  { left: '16%', top: '64%', transform: [{ rotate: '12deg' }] },
  { right: '16%', top: '64%', transform: [{ rotate: '-12deg' }] },
  { left: '38%', top: '24%' },
  { left: '38%', top: '43%' },
  { left: '38%', top: '62%' },
  { left: '38%', top: '79%' },
] as const;
```

7. Replace the old `barrel`, `face`, `slotGrid`, `slot`, `usedSlot`, `slotText`, and `pressed` styles with:

```tsx
barrelToy: {
  flex: 1,
  alignSelf: 'center',
  width: '78%',
  maxWidth: 360,
  minHeight: 250,
  marginVertical: spacing.md,
  borderWidth: 5,
  borderColor: colors.coral,
  borderRadius: radius.xl,
  backgroundColor: '#8A4B2A',
  shadowColor: colors.coral,
  shadowOpacity: 0.34,
  shadowRadius: 18,
},
barrelLid: {
  position: 'absolute',
  left: '13%',
  right: '13%',
  top: 18,
  height: 20,
  borderRadius: 999,
  backgroundColor: colors.yellow,
},
barrelFace: {
  position: 'absolute',
  alignSelf: 'center',
  top: '43%',
  color: colors.text,
  fontSize: 40,
  fontWeight: '900',
  letterSpacing: 0,
},
barrelSlot: {
  position: 'absolute',
  width: 64,
  height: 34,
  borderWidth: 3,
  borderColor: colors.yellow,
  borderRadius: 999,
  backgroundColor: '#18101B',
},
knife: {
  width: 82,
  height: 10,
  borderRadius: 999,
  backgroundColor: colors.text,
  borderRightWidth: 14,
  borderRightColor: colors.yellow,
},
monsterPop: {
  position: 'absolute',
  alignSelf: 'center',
  top: -8,
  width: 118,
  height: 92,
  alignItems: 'center',
  justifyContent: 'center',
  borderRadius: radius.xl,
  backgroundColor: colors.mint,
},
monsterText: {
  color: colors.background,
  fontSize: 24,
  fontWeight: '900',
  letterSpacing: 0,
},
```

- [ ] **Step 4: Run focused luck tests and typecheck**

Run:

```bash
npm test -- --runInBand src/screens/games/__tests__/luckGames.test.tsx
npm run typecheck
```

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/screens/games/BarrelMonsterGameScreen.tsx src/screens/games/__tests__/luckGames.test.tsx
git commit -m "feat: make barrel monster object-first"
```

---

## Task 3: Migrate 악어 덥석 To Direct Tooth Hit Zones

**Files:**
- Modify: `src/screens/games/CrocodileGameScreen.tsx`
- Modify: `src/screens/games/__tests__/luckGames.test.tsx`

- [ ] **Step 1: Update crocodile tests**

In `src/screens/games/__tests__/luckGames.test.tsx`, replace crocodile text-button tests with:

```tsx
test('crocodile renders direct tooth hit zones', async () => {
  const { getByTestId, getByText, queryByText } = renderWithSeededState(<CrocodileGameScreen />);

  await waitFor(() => expect(getByText('악어 덥석')).toBeTruthy());
  expect(getByText('현재 차례')).toBeTruthy();
  expect(getByTestId('action-stage-crocodile')).toBeTruthy();
  expect(getByTestId('crocodile-mouth-open')).toBeTruthy();
  expect(getByTestId('crocodile-tooth-1')).toBeTruthy();
  expect(getByTestId('crocodile-tooth-12')).toBeTruthy();
  expect(queryByText('이빨 1')).toBeNull();
});

test('crocodile danger tooth closes the mouth and finishes the round', async () => {
  let latestState: GameState | null = null;
  const { getByTestId } = renderWithSeededState(
    <>
      <CrocodileGameScreen />
      <StateCapture onState={(state) => {
        latestState = state;
      }}
      />
    </>,
  );

  await waitFor(() => expect(getByTestId('crocodile-tooth-1')).toBeTruthy());
  fireEvent.press(getByTestId('crocodile-tooth-1'));

  expect(getByTestId('crocodile-mouth-closed')).toBeTruthy();
  expect(triggerWarningMock).toHaveBeenCalledWith(true);
  expect(router.replace).toHaveBeenCalledWith('/result');
  await waitFor(() => expectFinishedRoundState(latestState, 1));
});

test('safe crocodile tooth presses down and advances turn', async () => {
  let latestState: GameState | null = null;
  const { getByTestId } = renderWithSeededState(
    <>
      <CrocodileGameScreen />
      <StateCapture onState={(state) => {
        latestState = state;
      }}
      />
    </>,
  );

  await waitFor(() => expect(getByTestId('crocodile-tooth-2')).toBeTruthy());
  fireEvent.press(getByTestId('crocodile-tooth-2'));

  expect(getByTestId('crocodile-tooth-2-pressed')).toBeTruthy();
  expect(triggerWarningMock).not.toHaveBeenCalled();
  expect(router.replace).not.toHaveBeenCalled();
  await waitFor(() => expect(latestState).toMatchObject({ currentPlayerIndex: 1 }));
});
```

- [ ] **Step 2: Run focused luck tests and verify they fail**

Run:

```bash
npm test -- --runInBand src/screens/games/__tests__/luckGames.test.tsx
```

Expected: FAIL because crocodile action IDs do not exist yet.

- [ ] **Step 3: Implement direct tooth interaction**

In `src/screens/games/CrocodileGameScreen.tsx`:

1. Replace imports:

```tsx
import { StyleSheet, Text, View } from 'react-native';
import { ActionFeedbackBadge, ActionHint, ActionHitZone, ActionStage, type ActionFeedback } from '@/components/action/ActionStage';
```

2. Add feedback state:

```tsx
const [feedback, setFeedback] = useState<ActionFeedback>('idle');
const [mouthClosed, setMouthClosed] = useState(false);
```

3. Reset feedback:

```tsx
const restartGame = () => {
  setDangerTooth(createDangerTooth());
  setUsedTeeth([]);
  setFeedback('idle');
  setMouthClosed(false);
};
```

4. Replace `pressTooth`:

```tsx
const pressTooth = (toothIndex: number) => {
  if (usedTeeth.includes(toothIndex) || mouthClosed) {
    return;
  }

  setUsedTeeth((current) => [...current, toothIndex]);

  if (toothIndex === dangerTooth) {
    setFeedback('danger');
    setMouthClosed(true);
    void triggerWarning(state.vibrationEnabled);
    dispatch({ type: 'finishRound', penaltyPlayer: currentPlayer });
    router.replace('/result');
    return;
  }

  setFeedback('safe');
  dispatch({ type: 'advanceTurn' });
};
```

5. Replace the `<GameStage>` block with:

```tsx
<ActionStage testID="action-stage-crocodile" variant="crocodile" feedback={feedback} style={styles.visualStage}>
  <ActionHint currentPlayer={currentPlayer}>이빨 하나를 눌러주세요</ActionHint>
  <View testID={mouthClosed ? 'crocodile-mouth-closed' : 'crocodile-mouth-open'} style={[styles.crocodileHead, mouthClosed ? styles.closedHead : null]}>
    <View style={styles.eyeRow}>
      <View style={styles.eye} />
      <View style={styles.eye} />
    </View>
    <View style={[styles.mouth, mouthClosed ? styles.closedMouth : null]}>
      {Array.from({ length: TOOTH_COUNT }).map((_, index) => {
        const used = usedTeeth.includes(index);
        return (
          <ActionHitZone
            key={index}
            accessibilityLabel={`${index + 1}번 이빨`}
            disabled={used || mouthClosed}
            onPress={() => pressTooth(index)}
            style={[styles.tooth, used ? styles.usedTooth : null]}
            testID={`crocodile-tooth-${index + 1}`}
          >
            {used ? <View testID={`crocodile-tooth-${index + 1}-pressed`} style={styles.toothPressedMark} /> : null}
          </ActionHitZone>
        );
      })}
    </View>
  </View>
  {feedback === 'safe' ? <ActionFeedbackBadge tone="safe" label="안전!" /> : null}
  {feedback === 'danger' ? <ActionFeedbackBadge tone="danger" label="덥석!" /> : null}
</ActionStage>
```

6. Replace old crocodile styles with:

```tsx
crocodileHead: {
  flex: 1,
  alignSelf: 'center',
  width: '92%',
  maxWidth: 420,
  minHeight: 260,
  marginVertical: spacing.md,
  justifyContent: 'center',
  borderWidth: 5,
  borderColor: colors.mint,
  borderRadius: radius.xl,
  backgroundColor: '#1FB86B',
  padding: spacing.md,
  gap: spacing.lg,
},
closedHead: {
  borderColor: colors.danger,
  transform: [{ scaleY: 0.88 }],
},
eyeRow: {
  flexDirection: 'row',
  justifyContent: 'center',
  gap: spacing.xl,
},
eye: {
  width: 34,
  height: 34,
  borderWidth: 5,
  borderColor: colors.background,
  borderRadius: 17,
  backgroundColor: colors.yellow,
},
mouth: {
  flexDirection: 'row',
  flexWrap: 'wrap',
  justifyContent: 'center',
  gap: spacing.sm,
  borderWidth: 5,
  borderColor: colors.background,
  borderRadius: radius.xl,
  backgroundColor: '#30152A',
  padding: spacing.md,
},
closedMouth: {
  minHeight: 76,
  backgroundColor: colors.danger,
},
tooth: {
  width: 54,
  height: 62,
  borderWidth: 2,
  borderColor: colors.border,
  borderRadius: radius.sm,
  backgroundColor: colors.text,
},
usedTooth: {
  height: 36,
  marginTop: 26,
  backgroundColor: colors.mutedText,
},
toothPressedMark: {
  width: 24,
  height: 8,
  borderRadius: 999,
  backgroundColor: colors.background,
},
```

- [ ] **Step 4: Run focused tests and typecheck**

Run:

```bash
npm test -- --runInBand src/screens/games/__tests__/luckGames.test.tsx
npm run typecheck
```

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/screens/games/CrocodileGameScreen.tsx src/screens/games/__tests__/luckGames.test.tsx
git commit -m "feat: make crocodile teeth directly playable"
```

---

## Task 4: Migrate 운명의 룰렛 To Direct Wheel Interaction

**Files:**
- Modify: `src/screens/games/RouletteGameScreen.tsx`
- Modify: `src/screens/games/__tests__/luckGames.test.tsx`

- [ ] **Step 1: Update roulette tests**

In `src/screens/games/__tests__/luckGames.test.tsx`, replace roulette tests with:

```tsx
test('roulette renders a direct wheel hit zone', async () => {
  const { getByTestId, getByText, queryByText } = renderWithSeededState(<RouletteGameScreen />);

  await waitFor(() => expect(getByText('운명의 룰렛')).toBeTruthy());
  expect(getByText('현재 차례')).toBeTruthy();
  expect(getByTestId('action-stage-roulette')).toBeTruthy();
  expect(getByTestId('roulette-wheel')).toBeTruthy();
  expect(getByTestId('roulette-pointer')).toBeTruthy();
  expect(queryByText('돌리기')).toBeNull();
});

test('roulette wheel press finishes with a random penalty target', async () => {
  let latestState: GameState | null = null;
  const { getByTestId } = renderWithSeededState(
    <>
      <RouletteGameScreen />
      <StateCapture onState={(state) => {
        latestState = state;
      }}
      />
    </>,
  );

  await waitFor(() => expect(getByTestId('roulette-wheel')).toBeTruthy());
  fireEvent.press(getByTestId('roulette-wheel'));

  expect(getByTestId('roulette-selected-player-1')).toBeTruthy();
  expect(router.replace).toHaveBeenCalledWith('/result');
  await waitFor(() => expectFinishedRoundState(latestState, 1));
});
```

- [ ] **Step 2: Run focused luck tests and verify they fail**

Run:

```bash
npm test -- --runInBand src/screens/games/__tests__/luckGames.test.tsx
```

Expected: FAIL because roulette action IDs do not exist yet.

- [ ] **Step 3: Implement tappable roulette wheel**

In `src/screens/games/RouletteGameScreen.tsx`:

1. Replace imports:

```tsx
import { StyleSheet, Text, View } from 'react-native';
import { ActionFeedbackBadge, ActionHint, ActionHitZone, ActionStage, type ActionFeedback } from '@/components/action/ActionStage';
```

2. Add feedback:

```tsx
const [feedback, setFeedback] = useState<ActionFeedback>('idle');
```

3. Reset feedback:

```tsx
const restartGame = () => {
  setSelectedPlayer(null);
  setFeedback('idle');
};
```

4. Rename `finishWithRandomPlayer` to `spinWheel` and guard duplicates:

```tsx
const spinWheel = () => {
  if (players.length === 0 || selectedPlayer !== null) {
    return;
  }
  const penaltyPlayer = players[getRandomIndex(players.length)];
  setFeedback('active');
  setSelectedPlayer(penaltyPlayer);
  dispatch({ type: 'finishRound', penaltyPlayer });
  router.replace('/result');
};
```

5. Replace the `<GameStage>` and bottom button with:

```tsx
<ActionStage testID="action-stage-roulette" variant="roulette" feedback={feedback} style={styles.visualStage}>
  <ActionHint currentPlayer={currentPlayer}>룰렛 원판을 돌려주세요</ActionHint>
  <ActionHitZone
    accessibilityLabel="룰렛 원판"
    disabled={selectedPlayer !== null}
    onPress={spinWheel}
    style={styles.wheelButton}
    testID="roulette-wheel"
  >
    <View style={styles.wheelFace}>
      {players.map((player, index) => {
        const angle = (index / players.length) * Math.PI * 2 - Math.PI / 2;
        const left = `${50 + Math.cos(angle) * 31}%`;
        const top = `${50 + Math.sin(angle) * 31}%`;
        return (
          <View
            key={player}
            testID={selectedPlayer === player ? `roulette-selected-player-${player}` : `roulette-player-${player}`}
            style={[
              styles.wheelNumber,
              index % 2 === 0 ? styles.segmentCoral : styles.segmentMint,
              selectedPlayer === player ? styles.selectedSegment : null,
              { left, top },
            ]}
          >
            <Text style={styles.segmentText}>{`${player}번`}</Text>
          </View>
        );
      })}
    </View>
  </ActionHitZone>
  <View testID="roulette-pointer" style={styles.pointer}>
    <Text style={styles.pointerText}>▼</Text>
  </View>
  {selectedPlayer ? <ActionFeedbackBadge tone="info" label={`${selectedPlayer}번 당첨!`} /> : null}
</ActionStage>
```

6. Replace old roulette styles with:

```tsx
wheelButton: {
  flex: 1,
  alignSelf: 'center',
  width: '88%',
  maxWidth: 360,
  minHeight: 300,
},
wheelFace: {
  width: '100%',
  aspectRatio: 1,
  alignSelf: 'center',
  borderWidth: 8,
  borderColor: colors.yellow,
  borderRadius: 999,
  backgroundColor: colors.surface,
  shadowColor: colors.yellow,
  shadowOpacity: 0.28,
  shadowRadius: 20,
},
wheelNumber: {
  position: 'absolute',
  width: 78,
  minHeight: 54,
  marginLeft: -39,
  marginTop: -27,
  alignItems: 'center',
  justifyContent: 'center',
  borderWidth: 2,
  borderColor: colors.background,
  borderRadius: radius.md,
},
segmentCoral: {
  backgroundColor: colors.coral,
},
segmentMint: {
  backgroundColor: colors.mint,
},
selectedSegment: {
  borderColor: colors.yellow,
  borderWidth: 4,
  transform: [{ scale: 1.12 }],
},
segmentText: {
  color: colors.background,
  fontSize: 18,
  fontWeight: '900',
  letterSpacing: 0,
},
pointer: {
  position: 'absolute',
  top: 52,
  alignSelf: 'center',
  width: 58,
  height: 58,
  alignItems: 'center',
  justifyContent: 'center',
  borderWidth: 3,
  borderColor: colors.text,
  borderRadius: 29,
  backgroundColor: colors.background,
},
pointerText: {
  color: colors.yellow,
  fontSize: 30,
  fontWeight: '900',
  letterSpacing: 0,
},
```

- [ ] **Step 4: Run focused tests and typecheck**

Run:

```bash
npm test -- --runInBand src/screens/games/__tests__/luckGames.test.tsx
npm run typecheck
```

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/screens/games/RouletteGameScreen.tsx src/screens/games/__tests__/luckGames.test.tsx
git commit -m "feat: make roulette wheel directly playable"
```

---

## Task 5: Migrate 폭탄 돌리기 To Direct Bomb Object

**Files:**
- Modify: `src/screens/games/BombPassGameScreen.tsx`
- Modify: `src/screens/games/__tests__/luckGames.test.tsx`

- [ ] **Step 1: Update bomb tests**

In `src/screens/games/__tests__/luckGames.test.tsx`, replace bomb tests with:

```tsx
test('bomb pass renders a direct bomb object', async () => {
  const { getByTestId, getByText, queryByText } = renderWithSeededState(<BombPassGameScreen />);

  await waitFor(() => expect(getByText('폭탄 돌리기')).toBeTruthy());
  expect(getByText('현재 보유자')).toBeTruthy();
  expect(getByTestId('action-stage-bomb')).toBeTruthy();
  expect(getByTestId('bomb-object')).toBeTruthy();
  expect(getByTestId('bomb-countdown')).toBeTruthy();
  expect(queryByText('넘기기')).toBeNull();
});

test('bomb object tap advances safely before finishing with the final holder', async () => {
  let latestState: GameState | null = null;
  const { getByTestId } = renderWithSeededState(
    <>
      <BombPassGameScreen />
      <StateCapture onState={(state) => {
        latestState = state;
      }}
      />
    </>,
    [{ type: 'selectPlayerCount', count: 2 }],
  );

  await waitFor(() => expect(getByTestId('bomb-countdown')).toBeTruthy());

  fireEvent.press(getByTestId('bomb-object'));

  expect(triggerWarningMock).not.toHaveBeenCalled();
  expect(router.replace).not.toHaveBeenCalled();
  await waitFor(() => expect(latestState).toMatchObject({ currentPlayerIndex: 1 }));

  fireEvent.press(getByTestId('bomb-object'));
  fireEvent.press(getByTestId('bomb-object'));
  fireEvent.press(getByTestId('bomb-object'));

  expect(triggerWarningMock).toHaveBeenCalledWith(true);
  expect(router.replace).toHaveBeenCalledWith('/result');
  await waitFor(() => expectFinishedRoundState(latestState, 2));
});
```

- [ ] **Step 2: Run focused luck tests and verify they fail**

Run:

```bash
npm test -- --runInBand src/screens/games/__tests__/luckGames.test.tsx
```

Expected: FAIL because bomb action IDs do not exist yet.

- [ ] **Step 3: Implement direct bomb pass**

In `src/screens/games/BombPassGameScreen.tsx`:

1. Replace imports:

```tsx
import { StyleSheet, Text, View } from 'react-native';
import { ActionFeedbackBadge, ActionHint, ActionHitZone, ActionStage, type ActionFeedback } from '@/components/action/ActionStage';
```

2. Add feedback:

```tsx
const [feedback, setFeedback] = useState<ActionFeedback>('idle');
```

3. Reset feedback:

```tsx
const restartGame = () => {
  setRemainingPasses(createPassCount(players.length));
  setFeedback('idle');
};
```

4. Update `passBomb`:

```tsx
const passBomb = () => {
  if (feedback === 'danger') {
    return;
  }

  const nextRemaining = remainingPasses - 1;
  if (nextRemaining <= 0) {
    setFeedback('danger');
    void triggerWarning(state.vibrationEnabled);
    dispatch({ type: 'finishRound', penaltyPlayer: currentPlayer });
    router.replace('/result');
    return;
  }

  setFeedback(nextRemaining <= 2 ? 'active' : 'safe');
  setRemainingPasses(nextRemaining);
  dispatch({ type: 'advanceTurn' });
};
```

5. Replace `<GameStage>` and the bottom button with:

```tsx
<ActionStage testID="action-stage-bomb" variant="bomb" feedback={feedback} style={styles.visualStage}>
  <ActionHint currentPlayer={currentPlayer}>폭탄을 눌러 다음 사람에게 넘겨주세요</ActionHint>
  <ActionHitZone
    accessibilityLabel="폭탄 넘기기"
    disabled={feedback === 'danger'}
    onPress={passBomb}
    style={[styles.bombButton, remainingPasses <= 2 ? styles.warningBomb : null]}
    testID="bomb-object"
  >
    <View style={styles.fuse} />
    <View style={styles.bombCore}>
      <Text style={styles.bombText}>{remainingPasses <= 2 ? 'FAST' : 'TICK'}</Text>
      <Text testID="bomb-countdown" style={styles.timerText}>{remainingPasses}</Text>
    </View>
  </ActionHitZone>
  {feedback === 'safe' ? <ActionFeedbackBadge tone="safe" label="넘겼어요!" /> : null}
  {feedback === 'active' ? <ActionFeedbackBadge tone="info" label="빨라져요!" /> : null}
  {feedback === 'danger' ? <ActionFeedbackBadge tone="danger" label="파티 팝!" /> : null}
</ActionStage>
```

6. Replace old bomb styles with:

```tsx
bombButton: {
  flex: 1,
  alignSelf: 'center',
  width: '86%',
  maxWidth: 360,
  minHeight: 280,
},
warningBomb: {
  transform: [{ rotate: '-2deg' }, { scale: 1.03 }],
},
fuse: {
  width: 18,
  height: 76,
  borderRadius: 9,
  backgroundColor: colors.yellow,
  transform: [{ rotate: '18deg' }],
  marginBottom: -12,
},
bombCore: {
  width: 240,
  height: 240,
  alignItems: 'center',
  justifyContent: 'center',
  borderWidth: 7,
  borderColor: colors.coral,
  borderRadius: 120,
  backgroundColor: colors.surface,
  shadowColor: colors.coral,
  shadowOpacity: 0.38,
  shadowRadius: 24,
  gap: spacing.xs,
},
bombText: {
  color: colors.mutedText,
  fontSize: 22,
  fontWeight: '900',
  letterSpacing: 0,
},
timerText: {
  color: colors.yellow,
  fontSize: 72,
  fontWeight: '900',
  letterSpacing: 0,
  lineHeight: 82,
},
```

- [ ] **Step 4: Run focused tests and typecheck**

Run:

```bash
npm test -- --runInBand src/screens/games/__tests__/luckGames.test.tsx
npm run typecheck
```

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/screens/games/BombPassGameScreen.tsx src/screens/games/__tests__/luckGames.test.tsx
git commit -m "feat: make bomb pass object-first"
```

---

## Task 6: Add Action-State Image Prompt File

**Files:**
- Create: `docs/action-state-image-prompts.md`

- [ ] **Step 1: Create prompt file with exact sprite requirements**

Create `docs/action-state-image-prompts.md`:

```markdown
# Action-State Image Prompts

These prompts replace button-like game art with object-first sprite sets. Every prompt is intended for production-quality mobile game assets.

## Global Requirements For Every Image

- Transparent PNG background.
- Center each sprite with 15-25% transparent padding.
- If multiple sprites are in one sheet, keep wide empty transparent spacing between sprites so they can be cropped cleanly.
- No overlapping sprites.
- Use consistent cute neon party-game style across all prompts.
- High contrast for dark party environments.
- Avoid forced-drinking imagery, one-shot implications, or coercive alcohol framing.
- Use original toy-like object designs.
- Do not copy a specific commercial toy design.

## 1. Barrel Monster Action Sprites

Prompt:

> Create a production-quality mobile game sprite set on transparent background. Cute original fantasy party barrel monster toy, bright neon party colors, high contrast, rounded casual game style. Include separated sprites with large transparent spacing: idle barrel with 10 visible side holes, empty barrel lid, single shiny toy dagger side view, dagger inserted from left angle, dagger inserted from right angle, dagger inserted front angle, cute monster popping from barrel, barrel shake lines, safe sparkle, pop burst. No text, no logos, no realistic alcohol, no copyrighted toy likeness. Each sprite isolated with 20% transparent padding, clean edges, easy to crop.

## 2. Crocodile Snap Action Sprites

Prompt:

> Create a production-quality mobile game sprite set on transparent background. Cute monster crocodile head with open mouth, playful not scary, neon mint and coral party colors. Include separated sprites with large transparent spacing: open mouth head, closed mouth head, individual white tooth, pressed tooth, snap cloud, safe sparkle, danger flash burst. No text, no logos. Each sprite isolated with 20% transparent padding and clean crop boundaries.

## 3. Roulette Action Sprites

Prompt:

> Create a production-quality mobile game sprite set on transparent background. Bright party roulette wheel for numbered participants, cute casual mobile game style, high contrast. Include separated sprites: blank roulette wheel base with clear segment boundaries but no numbers, fixed pointer marker, selected segment glow, spinning blur ring, final burst. No text or numbers baked into the art. Each sprite centered with 20% transparent padding.

## 4. Bomb Pass Action Sprites

Prompt:

> Create a production-quality mobile game sprite set on transparent background. Cute party timer bomb object, toy-like and non-realistic, rounded, safe celebratory look. Include separated sprites: idle bomb timer, warning glow overlay, fast pulse ring, pass motion streak, party pop burst with confetti, small fuse sparkle. Avoid realistic explosion, danger realism, or violent tone. Each sprite isolated with wide transparent spacing.

## 5. Shared FX Sprites

Prompt:

> Create a production-quality transparent PNG sprite set for a cute neon party mobile game. Include separated FX sprites with large crop spacing: tap ripple, safe sparkle, danger snap cloud, result beam, confetti pop, circular glow, screen-edge flash. High contrast, clean alpha edges, no text, no logos, no background.
```

- [ ] **Step 2: Verify prompt file has no old single-image wording**

Run:

```bash
rg -n "single image|one image|background only|force drink|one-shot|원샷|강제" docs/action-state-image-prompts.md
```

Expected: no unsafe wording. The command may return no matches with exit code 1.

- [ ] **Step 3: Commit**

```bash
git add docs/action-state-image-prompts.md
git commit -m "docs: add action-state image prompts"
```

---

## Task 7: Full Regression Verification

**Files:**
- No file changes expected.

- [ ] **Step 1: Run typecheck**

Run:

```bash
npm run typecheck
```

Expected: PASS.

- [ ] **Step 2: Run all tests**

Run:

```bash
npm test -- --runInBand
```

Expected: PASS.

- [ ] **Step 3: Start or reuse the Expo web server**

Run:

```bash
npm run web -- --port 8084
```

Expected: Expo serves the app at `http://localhost:8084`.

If port `8084` is busy, use:

```bash
npm run web -- --port 8085
```

- [ ] **Step 4: Browser-check the four migrated games**

Open the local URL in a browser and verify:

- `술통 몬스터` shows a barrel object with direct hole targets, not text slot buttons.
- `악어 덥석` shows mouth/tooth targets, not text tooth buttons.
- `운명의 룰렛` spins from the wheel object, with no bottom `돌리기` button.
- `폭탄 돌리기` passes from the bomb object, with no bottom `넘기기` button.
- Current turn remains large.
- Game menu remains accessible.
- No banner ad appears during active game screens.

- [ ] **Step 5: Capture final status**

Run:

```bash
git status --short
```

Expected: only intentionally uncommitted files from prior unrelated work remain. New implementation commits from this plan should be cleanly committed.

---

## Follow-Up Plan Boundary

After this plan passes, write a second implementation plan for the remaining six games:

- 랜덤 미션 카드
- 왕 뽑기
- 밸런스 소수결
- 진실 혹은 벌칙
- 반응속도 터치
- 손가락 접기

The second plan should reuse `ActionStage` instead of adding a new framework.
