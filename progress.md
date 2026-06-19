Original prompt: 술자리/친구모임용 랜덤 벌칙 파티 게임 앱을 개발하고, 실제로 누를 맛과 결과 연출이 있는 출시 가능한 수준으로 개선한다.

# Party Penalty Game Progress

## Current Goal

Rebuild the weak game interactions so the app no longer feels like tapping generic buttons over static images.

## Quality Bar

- Crocodile teeth must visibly belong inside the crocodile mouth.
- Barrel monster must feel different from crocodile: choose barrel slots, insert knives, then pop.
- Roulette must visibly spin before judging a target.
- Result must feel like a final reveal, not plain text.
- Finger-fold questions must be party-safe but more socially interesting.
- A separate sub-agent must evaluate whether the result still feels like the old weak version.

## Latest Note

- Truth-or-penalty must not show a truth question as if it were a binary truth/penalty choice.
- Before choosing: show only the choice explanation.
- After choosing truth: show the question and answer actions only.
- Mission Card direct-result cards now stop at a three-envelope reveal step and use data-driven card titles/descriptions.
- Mission Card hides redraw controls while an envelope/manual selection is pending so players cannot skip the reveal.
- King Game auto-result commands now become sealed royal orders; king draw controls disappear after the king is chosen.
- King command wording now uses 왕명/봉인 language instead of direct "target" wording.
- Follow-up review found King still looked like "2번 당첨"; fixed by replacing the giant turn display with an explicit `이번 판 왕 / 왕 N번` badge and hidden-target hint.
- Mission/King envelope and seal choices now render as object-like envelope/seal panels with an opening state before the penalty reveal overlay.
- Verified with `npm run typecheck`, `npm test -- --runInBand`, and browser screenshots in `output/playwright/`.
- Fixed Reaction Touch fairness: player buttons now render in equal-size rows; 3-player mode uses three equal buttons instead of a stretched last button.
- Converted Game List from a long scroll list into a 5-item touch-paged app list with explicit previous/next controls.
- Constrained common screen content to a mobile app width (`maxWidth: 520`) so browser preview no longer reads like a desktop webpage.
- Latest verification artifacts: `output/playwright/reaction-equal-buttons.png`, `output/playwright/game-list-paged-app-layout.png`, and `output/web-game/shot-0.png`.
- 2026-06-19 user-simulation review recorded in `docs/user-test-feedback-2026-06-19.md`.
- Fixed web preview breakage caused by native AdMob imports by splitting web fallback and Android/iOS implementations.
- Added `docs/ad-monetization-plan.md`, centralized banner/rewarded ad policy, and kept participant reset/settings paths available from the ad break.
- Added a full-screen translucent turn gate overlay across every game so the next player number is shown directly before play resumes.
- Compacted the gameplay header/current-turn chip so the game object stays visually dominant.
