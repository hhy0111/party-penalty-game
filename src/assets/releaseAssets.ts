import type { ImageSourcePropType } from 'react-native';
import mainBackground from '../../assets/generated/release/backgrounds/main.png';
import introBackground from '../../assets/generated/release/backgrounds/intro.png';
import gameplayBackground from '../../assets/generated/release/backgrounds/gameplay.png';
import resultBackground from '../../assets/generated/release/backgrounds/result.png';
import adBreakBackground from '../../assets/generated/release/backgrounds/ad-break.png';
import settingsBackground from '../../assets/generated/release/backgrounds/settings.png';
import balanceArt from '../../assets/generated/release/game-art/balance.png';
import barrelArt from '../../assets/generated/release/game-art/barrel.png';
import bombArt from '../../assets/generated/release/game-art/bomb.png';
import crocodileArt from '../../assets/generated/release/game-art/crocodile.png';
import fingerArt from '../../assets/generated/release/game-art/finger.png';
import kingArt from '../../assets/generated/release/game-art/king.png';
import missionArt from '../../assets/generated/release/game-art/mission.png';
import reactionArt from '../../assets/generated/release/game-art/reaction.png';
import rouletteArt from '../../assets/generated/release/game-art/roulette.png';
import truthArt from '../../assets/generated/release/game-art/truth.png';
import finalPopFx from '../../assets/generated/release/effects/final-pop.png';
import penaltyBeamFx from '../../assets/generated/release/effects/penalty-beam.png';
import pulseRingFx from '../../assets/generated/release/effects/pulse-ring.png';
import resultBurstFx from '../../assets/generated/release/effects/result-burst.png';
import tapFlashFx from '../../assets/generated/release/effects/tap-flash.png';

export type ReleaseBackgroundVariant = 'main' | 'intro' | 'gameplay' | 'result' | 'adBreak' | 'settings';

export type ReleaseGameArtVariant =
  | 'roulette'
  | 'crocodile'
  | 'barrel'
  | 'bomb'
  | 'mission'
  | 'reaction'
  | 'king'
  | 'balance'
  | 'truth'
  | 'finger';

export const releaseBackgroundSources = {
  main: mainBackground,
  intro: introBackground,
  gameplay: gameplayBackground,
  result: resultBackground,
  adBreak: adBreakBackground,
  settings: settingsBackground,
} satisfies Record<ReleaseBackgroundVariant, ImageSourcePropType>;

export const releaseGameArtSources = {
  roulette: rouletteArt,
  crocodile: crocodileArt,
  barrel: barrelArt,
  bomb: bombArt,
  mission: missionArt,
  reaction: reactionArt,
  king: kingArt,
  balance: balanceArt,
  truth: truthArt,
  finger: fingerArt,
} satisfies Record<ReleaseGameArtVariant, ImageSourcePropType>;

export const releaseEffectSources = {
  finalPop: finalPopFx,
  penaltyBeam: penaltyBeamFx,
  pulseRing: pulseRingFx,
  resultBurst: resultBurstFx,
  tapFlash: tapFlashFx,
} satisfies Record<string, ImageSourcePropType>;
