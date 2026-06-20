# Release Status - 2026-06-20

This document records the current Google Play release state for the party penalty game app.

## App

- App name: 벌칙 파티
- Android package: `com.hhy01.partypenaltygame`
- Version: `1.0.0`
- Android versionCode: `1`
- Branch: `feature/party-penalty-game`

## Source Changes Ready To Commit

- Added the production AdMob Android app ID in `app.json`.
- Added production Android banner and rewarded ad unit fallback IDs for release builds in `src/services/adMob.android.ts`.
- Documented the production AdMob IDs in `docs/ad-monetization-plan.md`.
- Constrained the shared app frame to phone width (`390`) in `src/components/Screen.tsx`.
- Added a component test that verifies the phone-width frame limit.

## AdMob

- Android app ID: `ca-app-pub-4402708884038037~6568529927`
- Banner ad unit: `ca-app-pub-4402708884038037/2310554869`
- Rewarded ad unit: `ca-app-pub-4402708884038037/8065178497`

Production Android release builds use these IDs when no environment override is supplied. Development and tests still use Google test IDs unless environment values are set.

## Android Release Bundle

- AAB path: `output/release/party-penalty-game-v1.0.0-code1-release.aab`
- Size: `53,207,261` bytes
- SHA-256: `1BD7E85B3BF682BB5188E19EFD2765FB31E1F3E635A5F06CCCA54E86A3F18788`
- Build command used: `.\gradlew.bat :app:bundleRelease`
- Signature check: `jarsigner -verify` reported `jar verified`

The `output/` directory is build output and is not expected to be committed.

## Google Play Console State

Current visible state: changes are saved but not yet submitted for Google review.

Completed or drafted items seen in Play Console:

- Production release draft has an uploaded AAB.
- Store listing information has been entered.
- Content rating survey has been submitted.
- Target audience/content is set to adults aged 18 and over.
- Privacy policy URL is set to `https://hhy0111.github.io/party-penalty-game/privacy-policy.html`.
- Ads declaration has been updated.
- Data safety form has been filled based on Google Mobile Ads SDK disclosures.
- App category is set as a game category.

Remaining Play Console action:

- Open the dashboard and complete any remaining required items.
- Return to Publishing overview.
- Submit the saved changes for review when the review submission button becomes enabled.

## Data Safety Answers Used

Because the app includes Google Mobile Ads SDK, the Play Console data safety form should declare collection/sharing for the ad SDK.

Selected data types:

- Approximate location
- App interactions
- Diagnostics
- Device or other IDs

For each selected type:

- Collected: yes
- Shared: yes
- Temporary processing: no
- Required: yes
- Purposes: advertising or marketing, analytics, fraud prevention/security/compliance

Do not select precise location, account creation, app functionality, developer communications, personalization, or account management unless the app changes to include those features.

## Store Listing Notes

Suggested release notes for the current `en-US` release field:

```text
<en-US>
Initial release of 벌칙 파티.

- Play 10 party penalty mini-games with numbered participants.
- Start quickly without names, login, or server setup.
- Includes roulette, crocodile, barrel monster, bomb pass, mission cards, king draw, balance choice, truth or penalty, reaction touch, and finger fold games.
- Shows current turn and penalty target clearly.
- Supports safe party play with penalties replaceable by drinks, water, or missions.
</en-US>
```

## Known Follow-Up

- Replace the current Expo default-style app icon with a store-ready icon that matches the party mini-game concept.
- Add final Google Play screenshots and feature graphic.
- Submit the Play Console publishing changes for review after the dashboard shows no remaining blockers.
