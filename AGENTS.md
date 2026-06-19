# Hermes Engineering Agent Guide

This repository uses the Hermes Engineering method for product-driven implementation. The app is a Korean mobile-first party penalty mini-game app, so every engineering decision must protect fast group play, clear visual feedback, and responsible safety copy.

## Mission

Build a launchable party penalty game that people can start in seconds at a gathering:

- No player names. Participants are always numbered `1번`, `2번`, `3번`.
- The current turn and penalty target must be visually dominant.
- Games should feel like tactile object play, not plain form input.
- The app decides a penalty target, but never pressures users to drink.
- Penalties must remain replaceable with water, soft drinks, or missions.

## Hermes Engineering Principles

### 1. Signal Before Scope

Before adding features, identify the user-visible signal:

- Does this make the next action clearer?
- Does this make the result more exciting?
- Does this reduce setup time?
- Does this improve replay value?

If the answer is weak, do not add the feature yet.

### 2. Action-First Interaction

Every game screen should be built around a recognizable physical action:

- Roulette: spin the wheel.
- Crocodile: press a tooth.
- Barrel monster: insert a dagger into a slot.
- Bomb pass: tap/pass the timer object.
- Mission card: draw and flip a card.
- Reaction game: hit a large personal pad.
- King draw: reveal a crown.
- Balance: choose between two large sides.
- Truth or penalty: reveal a card and choose.
- Finger fold: tap a participant hand/counter.

Text labels explain the action, but they must not be the main game object.

### 3. Fast Group Flow

Optimize for a noisy table:

- One-tap participant count selection.
- Short Korean instructions.
- Large buttons and hit zones.
- No account, no server dependency, no name entry.
- Menus must let users restart, reselect game, or reselect participant count without getting trapped.

### 4. Fun Loop Quality Bar

Each game needs all four loop moments:

1. Anticipation: suspense before action.
2. Action: tactile tap, spin, insert, draw, or choose.
3. Feedback: safe, warning, reveal, or snap/pop animation.
4. Result: penalty target number shown with strong effect.

If one of these moments is missing, the game is not launch-ready.

### 5. Responsible Party Design

Do not ship copy, images, or mechanics that imply forced drinking.

Avoid:

- `원샷`
- `마셔야 함`
- coercive drinking prompts
- intoxication jokes
- alcohol bottle hero imagery

Use:

- `벌칙 대상`
- `음료나 미션으로 대체`
- `잠깐 쉬어가기`
- `과음은 피해주세요`

### 6. Product Evidence Over Taste

For product or monetization decisions, agents should document:

- Target situation.
- User pain.
- Existing competitor pattern.
- Our differentiator.
- Risk.
- Next validation step.

Do not rely only on "looks fun." Tie every recommendation to a visible user benefit or market gap.

### 7. Competitor-Aware Defaults

Known competitor patterns:

- Many apps focus on large card/question packs.
- Some apps use participant names.
- Many apps frame themselves as drinking games.
- Some apps already offer multiple random selector mini-games.

Therefore this app should compete through:

- Faster no-name setup.
- Stronger object/action game feel.
- Safer non-coercive party positioning.
- Better Korean table-flow UX.
- Better visual polish and replay pacing.

### 8. Monetization Guardrails

Ads and paid packs are acceptable only when they do not break live play.

- No banner in touch-critical game screens.
- Reward/interstitial ad only after result or planned rest break.
- First few rounds must be ad-free.
- Paid packs should add replay value, not block the base game.
- Good paid pack candidates: mission packs, question packs, seasonal packs, MT/company-friendly packs.

### 9. Implementation Standards

- Keep game logic local and testable.
- Use typed constants or JSON-like data for game copy and card/question packs.
- Shared UI should preserve large turn/result hierarchy.
- Prefer reusable stage/effect primitives, but do not abstract away game-specific interaction.
- Touch zones should be stable, large, and visually aligned with the object art.
- Tests should cover round completion, penalty count, ad eligibility, no duplicate finish, and missing participant fallback.

### 10. Visual Asset Standards

- App text and numbers are rendered by the app, not baked into images.
- Transparent PNG assets must have real alpha, not checkerboard pixels.
- Game object sprites need clear idle, pressed, safe, danger, and result states.
- Effects must not obscure current turn or penalty target numbers.
- Touch-critical FX must use `pointerEvents="none"`.

## Required Review Before Major Feature Work

Before implementing a new game or large visual change, write or update a short note covering:

- User merit: why would a group choose this?
- Fun mechanic: what creates suspense and laughter?
- Competitive edge: what does this do better than similar apps?
- Safety: how does it avoid alcohol pressure?
- Validation: what should be tested in browser or on device?

## Done Definition

A change is done only when:

- The interaction is understandable without reading long instructions.
- Current turn and result target remain dominant.
- It works for 2-10 numbered participants.
- It has safe Korean copy.
- It has at least smoke-test coverage for the changed flow.
- It has been visually checked on a mobile-sized viewport or device when UI is affected.

