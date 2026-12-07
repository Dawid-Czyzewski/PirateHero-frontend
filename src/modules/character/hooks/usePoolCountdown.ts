"use client";

import { useCountdown } from "@/lib/ui/useCountdown";
import type { RegenPool } from "@/modules/character/regenPool";

export function usePoolCountdown(pool: RegenPool, onElapsed: () => void): RegenPool {
  const left = useCountdown(pool, pool.nextPointInSeconds, onElapsed);
  return { ...pool, nextPointInSeconds: left };
}
