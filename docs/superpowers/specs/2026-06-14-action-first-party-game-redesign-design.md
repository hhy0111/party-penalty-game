# Action-First Party Game Redesign Design

## Goal

Redesign the party penalty game screens so the app no longer feels like a list of numbered buttons. Each mini-game should feel like a tactile party toy on the phone: players interact with a large visual object, see immediate animation feedback, and only use participant numbers for turn/result clarity.

The existing safety framing remains unchanged. The app is a party penalty target selector, not a forced drinking app. Copy must continue to avoid coercive alcohol language and must keep the existing guidance that penalties can be replaced with drinks, water, or missions.

## Approved Direction

The approved direction is **Object Direct Manipulation**.

- The center of each game screen is a large interactive object.
- Touch targets are visual parts of that object, such as barrel holes, crocodile teeth, roulette segments, cards, pads, or fingers.
- Participant numbers remain prominent for current turn, next turn, and result screens.
- Participant numbers must not be the main gameplay button except where the game naturally needs player pads, such as reaction speed.
- Every interaction gives visible feedback: press-in, glow, shake, inserted object, flip, pop, snap, beam, or confetti-style party burst.
- The current `GameStage` concept should evolve from decorative art into a reusable interactive stage with hit zones and game-specific state visuals.

## Non-Goals

- Do not add participant name entry.
- Do not add a server API.
- Do not use ad popups during active games.
- Do not make the first pass a full physics engine.
- Do not depend on generated images being packed into a single uncut sheet. Prompts must request separated transparent sprites with enough spacing.

## UX Rules

### Common Screen Layout

Each game screen keeps:

- Top game header with menu.
- Very large current turn display.
- Next turn display.
- A central action stage that fills most of the usable screen.
- Minimal helper text below or inside the stage.

The main interaction belongs inside the central action stage. Bottom buttons should be used only for secondary actions such as reset, skip, or continue when a game state requires them.

### Turn Handling

- Current turn still advances by the existing numbered participant order.
- The stage should visually indicate that the current participant should act.
- Safe actions advance to the next participant after feedback.
- Danger or final actions complete the round and navigate to the result screen.

### Result Handling

The result screen stays visually dominant:

- "벌칙 대상" label.
- Target number as the largest element.
- Penalty count scoreboard.
- Result reveal animation and background FX.

## Game Redesigns

### 1. 운명의 룰렛

Current problem: The game relies on a simple spin button and rectangular participant segments.

New interaction:

- Show a large circular roulette wheel with one segment per participant.
- Each segment displays `1번`, `2번`, etc.
- The user taps or swipes the wheel to spin.
- The wheel accelerates, decelerates, and stops under a fixed pointer.
- The selected segment glows and the app moves to the result screen after a short reveal.

Required visuals:

- Transparent roulette wheel base.
- Pointer marker.
- Segment highlight glow.
- Spin blur/ring FX.
- Final selection burst.

### 2. 악어 덥석

Current problem: The game shows text-labeled tooth buttons.

New interaction:

- Show a cute monster/crocodile mouth opened wide.
- Teeth are actual visual hit zones inside the mouth.
- The current participant taps one tooth.
- Safe teeth press down, dim, or disappear into the gum.
- The danger tooth triggers mouth closing, snap cloud, screen shake, and result.

Required visuals:

- Open mouth base.
- Closed mouth state.
- Individual tooth sprites or tooth hit zone layout.
- Pressed tooth state.
- Snap cloud FX.
- Small sparkle for safe press.

### 3. 술통 몬스터

Current problem: The game shows text-labeled slots, so it does not feel like inserting a knife into a barrel.

New interaction:

- Show an original fantasy barrel or party box, not a direct copy of a specific toy.
- The barrel has visible side slots/holes.
- The current participant taps a slot.
- A knife/dagger sprite flies or slides into that exact slot and remains there.
- Safe slots stay occupied with inserted knives.
- The danger slot makes the barrel shake, the lid pop, and a cute monster jump out.

Required visuals:

- Barrel base with separated holes.
- Knife/dagger cutout.
- Inserted knife states for left, right, and front angles.
- Monster pop-up sprite.
- Barrel shake lines.
- Pop burst FX.

### 4. 폭탄 돌리기

Current problem: The game is mostly a pass button with a countdown.

New interaction:

- Show a large bomb or party timer object.
- The user taps or flicks the bomb to pass it.
- The bomb tilts, bounces, or slides when passed.
- Pulse speed, warning glow, and shake intensity increase as the hidden trigger gets closer.
- On trigger, use a party pop burst rather than realistic explosion.

Required visuals:

- Bomb/timer idle sprite.
- Warning glow layer.
- Shake/pulse ring FX.
- Pass motion streak.
- Party pop burst.

### 5. 랜덤 미션 카드

Current problem: The card exists, but interaction is still a basic button/card text reveal.

New interaction:

- Show a deck of cards.
- The user taps or drags the top card.
- A card slides out, flips, and reveals the mission.
- Outcome-specific visual hints appear, such as arrow left/right, crown, shield, or reroll swirl.

Required visuals:

- Card deck back.
- Single card back.
- Card front frame.
- Flip transition frames or reusable flip mask.
- Outcome icons: current, left, right, pick, exempt, reroll, all-play.

### 6. 반응속도 터치

Current problem: This game naturally needs participant touch pads, but it needs stronger stage feedback.

New interaction:

- Show a central traffic-light or party buzzer object.
- Participant pads remain large and numbered so multiple people can tap one device.
- Pads are styled as physical floor buttons, not plain list buttons.
- "아직!" state shows locked pads and a warning color.
- "지금!" state flashes the whole stage and activates pads.
- Early tap triggers a red fault pulse; valid tap triggers a ring burst on that pad.

Required visuals:

- Central signal light states: waiting, ready, go.
- Number pad frames.
- Tap ripple FX.
- Fault flash FX.
- Go flash FX.

### 7. 왕 뽑기

Current problem: The game mostly draws a random number and then shows command buttons.

New interaction:

- Show a crown or capsule draw machine.
- The crown rapidly hops across participant numbers.
- It slows down and lands on the king.
- Command cards slide in after the king reveal.
- The selected command card animates before determining or guiding the penalty target.

Required visuals:

- Crown sprite.
- Crown trail/spotlight.
- Command card backs/fronts.
- King reveal beam.
- Optional capsule/draw machine sprite.

### 8. 밸런스 소수결

Current problem: The game is A/B button selection with text.

New interaction:

- Show two large choice plates or a balance scale.
- Each current participant gets a token with their number.
- The user taps or drags the token onto A or B.
- After all choices, the scale tilts toward the larger group and the minority side lights up.
- If tied, both sides flash and a random spotlight chooses from all participants.

Required visuals:

- Balance scale base or two plate layout.
- Choice A/B panels.
- Participant token sprite.
- Minority spotlight.
- Tie flash FX.

### 9. 진실 혹은 벌칙

Current problem: The game is mostly two text buttons and question text.

New interaction:

- Show two large cards: 진실 and 벌칙.
- The current participant taps one card.
- The selected card flips.
- Truth reveals a question card with intensity color.
- Penalty card immediately routes to result with a reveal pulse.
- Refusal remains a clear action but should not be visually dominant over the card interaction.

Required visuals:

- Truth card back/front.
- Penalty card back/front.
- Question card frame by intensity: mild, normal, spicy.
- Card flip FX.
- Penalty pulse FX.

### 10. 손가락 접기

Current problem: The game uses participant buttons and numeric finger counts.

New interaction:

- Show a compact hand panel for each participant.
- Each hand has five visible finger icons.
- When a participant applies to the question, tapping their hand folds one finger visually.
- The first hand reaching zero glows and triggers result.
- Numbers remain labels on each hand panel.

Required visuals:

- Hand base with five fingers.
- Folded finger state or overlay.
- Per-player hand panel frame.
- Zero-finger reveal glow.
- Question card/banner frame.

## Asset Prompt Regeneration Requirements

The next image prompt file should replace the previous single-object prompt approach with state-based sprite prompts.

Global prompt requirements:

- Transparent background for sprites and FX.
- Large empty spacing between sprites if multiple sprites are requested in one image.
- No overlapping elements.
- Consistent light direction and style across all games.
- Cute casual party style, high contrast, bright colors, not a dark bar-only mood.
- Avoid real alcohol coercion or realistic drinking imagery.
- Use original toy-like designs, especially for the barrel monster.
- Export-friendly framing: each sprite centered with at least 15-25% transparent padding.
- Prefer separate files per sprite group when possible.

Prompt groups:

- `roulette-action-sprites`
- `crocodile-action-sprites`
- `barrel-monster-action-sprites`
- `bomb-pass-action-sprites`
- `mission-card-action-sprites`
- `reaction-action-sprites`
- `king-action-sprites`
- `balance-action-sprites`
- `truth-penalty-action-sprites`
- `finger-fold-action-sprites`
- `shared-fx-sprites`

## Architecture

### Components

Add a reusable action-stage layer:

- `ActionStage`: full-width central visual stage wrapper.
- `ActionHitZone`: invisible or semi-visual pressable region mapped to a sprite part.
- `SpriteLayer`: renders positioned images with predictable z-index.
- `StageFXLayer`: renders pointer-events-none visual effects.
- `TurnPrompt`: short current action hint tied to the current player.

The existing `GameStage` can either be refactored into `ActionStage` or kept as a decorative base while new components handle interaction. The preferred approach is to refactor it only if doing so does not destabilize all screens at once. Otherwise, introduce `ActionStage` beside it and migrate games one by one.

### Data

Add internal action asset metadata:

- Sprite source.
- Natural aspect ratio.
- Hit zone coordinates as percentages.
- State names such as `idle`, `pressed`, `danger`, `reveal`, `complete`.

Example shape:

```ts
type ActionHitZoneSpec = {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation?: number;
};
```

Game logic should keep existing participant-number state. Visual action metadata should not replace game rules.

### State Flow

Each action game follows this flow:

1. `idle`: current player is shown.
2. `acting`: player touches object part.
3. `feedback`: safe/danger animation plays.
4. `advance` or `finish`: safe moves to next player, danger moves to result.

The game should prevent duplicate touches during `feedback`.

### Ads

Ad behavior remains unchanged:

- No banner during active games.
- Video ads only after eligible result/ad-break flow.
- No forced ad popup during action animations.

## Implementation Phasing

### Phase 1: Core Action Framework

- Add reusable action stage components.
- Add shared FX helpers.
- Add tests for hit zones and duplicate-touch lockout.
- Keep existing game rules intact.

### Phase 2: High-Impact Toy Games

Migrate the games most affected by the user's feedback first:

1. 술통 몬스터
2. 악어 덥석
3. 운명의 룰렛
4. 폭탄 돌리기

These are the most important because they are supposed to feel like physical toys.

### Phase 3: Card and Choice Games

Migrate:

1. 랜덤 미션 카드
2. 왕 뽑기
3. 밸런스 소수결
4. 진실 혹은 벌칙

### Phase 4: Multi-Player Pad Games

Migrate:

1. 반응속도 터치
2. 손가락 접기

These can still show participant-number pads, but the pads must be visual game objects rather than plain text buttons.

### Phase 5: Prompt Regeneration and Asset Integration

- Create a new prompt file for action-state sprites only.
- Keep it separate from previous prompt documents.
- Integrate generated assets into `assets/generated/action`.
- Replace temporary CSS/React Native shapes with final sprites when available.

## Testing Strategy

Automated tests should verify behavior, not exact animation pixels.

Required tests:

- Every migrated game renders the action stage.
- Important object parts expose stable test IDs, such as `barrel-slot-1`, `crocodile-tooth-1`, `roulette-wheel`, `bomb-object`.
- Pressing a safe object part advances the turn after feedback.
- Pressing a danger object part completes the round and updates penalty counts.
- Duplicate touches during feedback are ignored.
- Active game screens still do not render banner ads.
- Result and ad-break rules remain unchanged.

Manual/browser verification:

- Open the web build in a browser.
- Check that toy games no longer look like button lists.
- Check mobile-width layout.
- Check that central objects are not covered by header, menu, or helper text.
- Check that game screens remain usable in dark environments with high contrast.

## Success Criteria

- A user can understand what to touch by looking at the object, not reading a list.
- 술통 몬스터 visibly feels like choosing a barrel hole and inserting a knife.
- 악어 덥석 visibly feels like pressing a tooth in an open mouth.
- 룰렛 visibly spins as a wheel.
- 폭탄 돌리기 visibly pulses, shakes, and passes as an object.
- The current turn and result number remain very large and clear.
- The app keeps the original safety and ad-flow requirements.
