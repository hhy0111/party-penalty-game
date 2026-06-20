# Ad Monetization Plan

## Banner Placements

Banners are allowed only on non-gameplay screens:

- `/player-count`: participant count selection bottom
- `/game-mode`: game mode selection bottom
- `/game-list`: manual game list bottom
- `/result`: result screen bottom
- `/settings`: settings screen bottom

Banners must not render during touch-heavy gameplay screens such as crocodile, barrel monster, bomb pass, reaction touch, roulette, mission card, king, balance, truth-or-penalty, or finger-fold.

## Rewarded Video Placement

- Trigger after every 10 completed rounds.
- Do not show before the first 3 completed rounds.
- Show only after a result or explicit ad guide screen.
- Never interrupt active gameplay.
- Continuing to the next round requires the ad guide flow.
- Stopping or choosing participants again must remain available without trapping the host.

## Runtime IDs

The app reads production AdMob unit IDs from:

- `EXPO_PUBLIC_ADMOB_BANNER_AD_UNIT_ID`
- `EXPO_PUBLIC_ADMOB_REWARDED_AD_UNIT_ID`

For Android release builds, the default production IDs are:

- App ID: `ca-app-pub-4402708884038037~6568529927`
- Banner: `ca-app-pub-4402708884038037/2310554869`
- Rewarded: `ca-app-pub-4402708884038037/8065178497`

If environment values are missing during development or tests, Google test ad unit IDs are used.

## Current Implementation

- Web preview uses a safe simulated ad fallback.
- Android and iOS load `react-native-google-mobile-ads` from platform-specific files.
- Settings keeps the ad-removal purchase area as a placeholder for a later in-app purchase pass.
