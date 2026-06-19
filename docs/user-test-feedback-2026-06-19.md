# User Test Feedback - 2026-06-19

## Test Scope

- Testers: two user-simulation sub agents and one direct browser walkthrough.
- Device target: mobile app layout in web preview, 390px-class viewport.
- Flow checked: age notice, player count, game mode, game list, roulette, crocodile, barrel monster, reaction touch, king game, result screen.

## Already Fixed During Intake

- Web preview was blocked by native AdMob imports.
- AdMob is now platform-separated: web uses a safe fallback, Android/iOS load `react-native-google-mobile-ads`.
- Banner placeholder remains available on web while native banner code is isolated to Android/iOS.
- Verification after the fix: `npm run typecheck`, `npm test -- --runInBand`, and web HTTP 200 passed.

## Positive Feedback

- The app no longer looks like a plain desktop webpage after the mobile width constraint.
- Game list now has an obvious back button and paged layout.
- Roulette now reads as a real wheel rather than a plain random result button.
- Crocodile teeth are visually closer to the crocodile mouth than before.
- Barrel monster currently feels the strongest: slots relate to the barrel, safe selections leave inserted-object feedback, and the screen feels different from crocodile.
- King game improved because the target is hidden behind king orders and seals instead of immediately showing "N번 당첨".

## Critical Issues

### P0 - Crocodile Touch Targets Overlap

The crocodile teeth are visually aligned, but Playwright found overlapping hit areas. Tapping one tooth can be intercepted by another tooth button.

Required fix:
- Make tooth hitboxes non-overlapping.
- Bind each hitbox to the exact visible tooth rectangle.
- Disable accidental page scroll during tooth taps.

### P0 - Web QA Must Stay Available After Native SDK Changes

The AdMob native import broke the browser preview. This is fixed now, but it should become a regression rule.

Required fix:
- Keep web-safe fallbacks for every native-only dependency.
- Add a lightweight web boot check before release builds.

### P1 - Result Reveal Is Still Too Abrupt In Some Games

Several games still jump from action to result too quickly. The user expectation is not just "who got selected", but the moment of being caught.

Required fix:
- Add per-game caught moments before navigating to `ResultScreen`.
- Crocodile: mouth snap, screen shake, tooth flash.
- Barrel: slot burst, monster pop, barrel bounce.
- Bomb: hidden countdown, flash, smoke burst.
- Roulette: slow final ticks, pointer bounce, winner segment glow.
- King/Card: seal tear or card flip before final reveal.

### P1 - Reaction Touch Needs Clearer Fairness

Buttons are now equal for small player counts, but the play window can pass too quickly and the reason for losing is not clear enough.

Required fix:
- Keep all player buttons equal size for every player count.
- Add a visible "ready -> wait -> go" sequence.
- Show why a player lost: early touch, late touch, no touch.
- Consider team/round mode for 6-10 players because one phone can become crowded.

### P1 - Ad Break Should Never Trap The Host

Sub-agent host feedback: after 10 rounds, ad break should not block people from stopping, changing participants, or leaving the session.

Required fix:
- Ad break screen should include "게임 선택", "참가자 다시 선택", or "그만하기" paths.
- Rewarded ad should appear only after user action and never during an active game.

## Important Improvements

### P2 - Game List Should Support Swipe

The paged list works, but it feels like a web page because page movement is button-only.

Recommended fix:
- Add horizontal swipe/drag between pages.
- Keep previous/next buttons as fallback.

### P2 - Age Notice Copy Wraps Poorly

On narrow mobile width, one sentence wraps awkwardly.

Recommended fix:
- Shorten the sentence or reduce text width/font for the notice copy.

### P2 - Header Turn Text Is Too Small For Group Play

Sub-agent feedback: spectators across a table may miss the small "현재/다음" header.

Recommended fix:
- Keep the large center turn display.
- Add a compact but bolder repeated turn badge near the game object.

### P2 - Menu Has Too Many Equal-Weight Choices

The menu works, but six equal options slow down the host.

Recommended fix:
- Put "닫기" as a top close action.
- Group reset/destructive actions lower.
- Keep "게임 설명 다시 보기" but make it secondary.

### P2 - Truth Or Penalty Needs Stricter Question Types

Earlier generic prompt-like questions made the game feel mismatched. Current direction is better, but the dataset should keep a strict rule:

- Truth questions must be answerable as a personal reveal.
- Penalty actions must not be displayed as if they were truth questions.
- Avoid generic small-talk questions unless they trigger a meaningful group reaction.

## Recommended Next Build Order

1. Fix crocodile hitbox overlap and no-scroll behavior.
2. Add per-game reveal animations before result navigation.
3. Upgrade reaction touch feedback and 6-10 player layout.
4. Add swipe paging to game list.
5. Tighten truth/card/king content data and result copy.
6. Re-run sub-agent review with the same criteria.

