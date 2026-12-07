"use client";

import { useEffect, useState } from "react";

const TICK_MS = 1000;

type Countdown = { source: unknown; start: number | null; left: number | null };

function secondsLeft(countdown: Countdown, source: unknown, seconds: number | null): number | null {
  if (countdown.source === source) return countdown.left;
  const restarted = countdown.start !== seconds || countdown.left === 0;
  return restarted ? seconds : countdown.left;
}

export function useCountdown(source: unknown, seconds: number | null, onElapsed: () => void): number | null {
  const [countdown, setCountdown] = useState<Countdown>({ source, start: seconds, left: seconds });
  const left = secondsLeft(countdown, source, seconds);
  const running = left !== null && left > 0;

  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => {
      setCountdown((previous) => {
        const current = secondsLeft(previous, source, seconds);
        return { source, start: seconds, left: current === null ? null : Math.max(0, current - 1) };
      });
    }, TICK_MS);
    return () => clearInterval(timer);
  }, [source, seconds, running]);

  useEffect(() => {
    if (left === 0) onElapsed();
  }, [left, onElapsed]);

  return left;
}
