"use client";

import { useCallback, useState } from "react";
import type { CharacterSheet } from "@/modules/character/characterSheet";
import { levelUpFrom, levelUpNotice, mergeLevelUps, type LevelChange, type LevelUp, type LevelUpNotice } from "@/modules/character/levelUp";

export type LevelUpNoticeSession = {
  notice: LevelUpNotice | null;
  announce: (change: LevelChange) => void;
  dismiss: () => void;
};

export function useLevelUpNotice(character: Pick<CharacterSheet, "level" | "maxHp" | "experience">): LevelUpNoticeSession {
  const [pending, setPending] = useState<LevelUp | null>(null);

  const announce = useCallback((change: LevelChange) => {
    const levelUp = levelUpFrom(change);
    if (levelUp) setPending((current) => mergeLevelUps(current, levelUp));
  }, []);

  const dismiss = useCallback(() => setPending(null), []);

  return { notice: pending ? levelUpNotice(pending, character) : null, announce, dismiss };
}
