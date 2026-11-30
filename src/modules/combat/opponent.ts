import type { Appearance } from "@/modules/character/appearance";
import type { CharacterStats } from "@/modules/character/characterSheet";

export type Opponent = {
  id: string;
  nick: string;
  level: number;
  medals: number;
  maxHp: number;
  stats: CharacterStats;
  look: Appearance;
};

export function isHardFor(opponent: Opponent, playerLevel: number): boolean {
  return opponent.level > playerLevel;
}
