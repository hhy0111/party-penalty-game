import { useCallback, useEffect, useRef, useState } from 'react';
import { router } from 'expo-router';
import type { GameAction } from '@/store/gameStore';

export const PENALTY_REVEAL_DURATION_MS = 1200;

type UsePenaltyRevealParams = {
  dispatch: (action: GameAction) => void;
  durationMs?: number;
  preRevealDelayMs?: number;
};

function isTestEnvironment() {
  return (globalThis as { process?: { env?: { NODE_ENV?: string } } }).process?.env?.NODE_ENV === 'test';
}

export function usePenaltyReveal({
  dispatch,
  durationMs = PENALTY_REVEAL_DURATION_MS,
  preRevealDelayMs = 0,
}: UsePenaltyRevealParams) {
  const [penaltyRevealPlayer, setPenaltyRevealPlayer] = useState<number | null>(null);
  const [revealPending, setRevealPending] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const revealingRef = useRef(false);

  const clearRevealTimer = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const cancelPenaltyReveal = useCallback(() => {
    clearRevealTimer();
    revealingRef.current = false;
    setRevealPending(false);
    setPenaltyRevealPlayer(null);
  }, [clearRevealTimer]);

  useEffect(() => cancelPenaltyReveal, [cancelPenaltyReveal]);

  const finishWithPenaltyReveal = useCallback(
    (penaltyPlayer: number) => {
      if (revealingRef.current) {
        return;
      }

      revealingRef.current = true;
      setRevealPending(true);

      const showPenaltyReveal = () => {
        setRevealPending(false);
        setPenaltyRevealPlayer(penaltyPlayer);
        dispatch({ type: 'finishRound', penaltyPlayer });

        const revealDuration = isTestEnvironment() ? 0 : durationMs;
        if (revealDuration <= 0) {
          router.replace('/result');
          return;
        }

        timerRef.current = setTimeout(() => {
          timerRef.current = null;
          router.replace('/result');
        }, revealDuration);
      };

      const delayBeforeOverlay = isTestEnvironment() ? 0 : preRevealDelayMs;
      if (delayBeforeOverlay <= 0) {
        showPenaltyReveal();
        return;
      }

      timerRef.current = setTimeout(() => {
        timerRef.current = null;
        showPenaltyReveal();
      }, delayBeforeOverlay);
    },
    [dispatch, durationMs, preRevealDelayMs],
  );

  return {
    cancelPenaltyReveal,
    finishWithPenaltyReveal,
    isPenaltyRevealing: revealPending || penaltyRevealPlayer !== null,
    penaltyRevealPlayer,
  };
}
