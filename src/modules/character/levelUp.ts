import type { CharacterSheet } from "@/modules/character/characterSheet";

export type LevelChange = { before: number; after: number };

export type LevelUp = { from: number; to: number };

export type LevelUpNotice = LevelUp & { maxHp: number; nextThreshold: number };

export const LEVEL_UP_TITLE = "Nowy poziom!";

export function levelUpFrom({ before, after }: LevelChange): LevelUp | null {
  return after > before ? { from: before, to: after } : null;
}

export function mergeLevelUps(current: LevelUp | null, next: LevelUp): LevelUp {
  return current ? { from: Math.min(current.from, next.from), to: Math.max(current.to, next.to) } : next;
}

export function levelUpNotice(levelUp: LevelUp, character: Pick<CharacterSheet, "level" | "maxHp" | "experience">): LevelUpNotice | null {
  if (character.level < levelUp.to) return null;
  return { ...levelUp, to: character.level, maxHp: character.maxHp, nextThreshold: character.experience.required };
}
