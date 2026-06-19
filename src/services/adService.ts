import { type GameMode } from '@/store/gameStore';

export const REWARDED_AD_ROUND_INTERVAL = 10;
export const MIN_COMPLETED_ROUNDS_BEFORE_REWARDED_AD = 3;

export type BannerAdPlacement = {
  readonly route: '/player-count' | '/game-mode' | '/game-list' | '/result' | '/settings';
  readonly label: string;
};

export const BANNER_AD_PLACEMENTS: readonly BannerAdPlacement[] = [
  { route: '/player-count', label: '참가자 수 선택 하단' },
  { route: '/game-mode', label: '게임 선택 방식 하단' },
  { route: '/game-list', label: '게임 직접 선택 하단' },
  { route: '/result', label: '결과 화면 하단' },
  { route: '/settings', label: '설정 화면 하단' },
];

const BANNER_ALLOWED_ROUTES: ReadonlySet<string> = new Set(BANNER_AD_PLACEMENTS.map((placement) => placement.route));

export function canShowBannerOnRoute(route: string): boolean {
  return BANNER_ALLOWED_ROUTES.has(route);
}

export function getBannerAdPlacements(): readonly BannerAdPlacement[] {
  return BANNER_AD_PLACEMENTS;
}

export function shouldShowRewardedAdAfterRound(completedRoundCount: number): boolean {
  return completedRoundCount > MIN_COMPLETED_ROUNDS_BEFORE_REWARDED_AD
    && completedRoundCount % REWARDED_AD_ROUND_INTERVAL === 0;
}

export function getPostAdDestination(mode: GameMode | null): '/game-intro' | '/game-list' {
  return mode === 'random' ? '/game-intro' : '/game-list';
}
