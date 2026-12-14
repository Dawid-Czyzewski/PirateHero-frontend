"use client";

import { useEffect, useState } from "react";
import { secondsUntil, type QuestTimer } from "@/modules/quests/questStatus";

const TICK_MS = 1000;

const WINDOW_WAKE_EVENTS = ["focus", "pageshow"] as const;

export function useQuestCountdown(timer: QuestTimer | null): number | null {
  const [now, setNow] = useState(0);
  const left = timer ? secondsUntil(timer, now) : null;
  const running = left !== null && left > 0;

  useEffect(() => {
    if (!running) return;
    const tick = () => setNow(Date.now());
    const interval = setInterval(tick, TICK_MS);
    for (const event of WINDOW_WAKE_EVENTS) window.addEventListener(event, tick);
    document.addEventListener("visibilitychange", tick);
    return () => {
      clearInterval(interval);
      for (const event of WINDOW_WAKE_EVENTS) window.removeEventListener(event, tick);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [running]);

  return left;
}
