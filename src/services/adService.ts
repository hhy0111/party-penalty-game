import { type GameMode } from '@/store/gameStore';

const BANNER_ALLOWED_ROUTES = new Set([
  '/player-count',
  '/game-mode',
  '/game-list',
  '/result',
  '/settings',
]);

export function canShowBannerOnRoute(route: string): boolean {
  return BANNER_ALLOWED_ROUTES.has(route);
}

export function getPostAdDestination(mode: GameMode | null): '/game-intro' | '/game-list' {
  return mode === 'random' ? '/game-intro' : '/game-list';
}
