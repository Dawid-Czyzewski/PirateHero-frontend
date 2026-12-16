"use client";

import { useEffect } from "react";
import type { RegenPool } from "@/modules/character/regenPool";
import { useQuestCountdown } from "@/modules/quests/hooks/useQuestCountdown";
import type { QuestSnapshot } from "@/modules/quests/questStatus";

export function useQuestEnergy(snapshot: QuestSnapshot | null, onRegenerated: () => void): RegenPool | null {
  const left = useQuestCountdown(snapshot?.energyTimer ?? null);
  const regenerated = left === 0;

  useEffect(() => {
    if (regenerated) onRegenerated();
  }, [regenerated, onRegenerated]);

  return snapshot ? { ...snapshot.board.energy, nextPointInSeconds: left } : null;
}
