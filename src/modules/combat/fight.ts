import type { Appearance } from "@/modules/character/appearance";
import type { CharacterStats } from "@/modules/character/characterSheet";

export type FighterSide = "attacker" | "defender";

export type FighterSummary = CharacterStats & { name: string; level: number; maxHp: number };

export type FightRound = {
  number: number;
  striker: FighterSide;
  damage: number;
  attackerHp: number;
  defenderHp: number;
};

export type FightReward = { experience: number; onions: number; medals: number };

export type Change = { before: number; after: number };

export type Fight = {
  attacker: FighterSummary;
  defender: { id: string; look: Appearance; fighter: FighterSummary };
  winner: FighterSide;
  knockout: boolean;
  rounds: FightRound[];
  reward: FightReward;
  level: Change;
  medals: Change;
  fightPointCost: number;
};

export const FIGHT_POINT_COST = 1;

export const FIGHT_COST_LABEL = `-${FIGHT_POINT_COST} pkt walki`;

export const FIGHT_ACTION_LABEL = `Walcz (${FIGHT_COST_LABEL})`;

export function attackerWon(fight: Fight): boolean {
  return fight.winner === "attacker";
}

export function leveledUp(fight: Fight): boolean {
  return fight.level.after > fight.level.before;
}

export function signed(value: number): string {
  return value > 0 ? `+${value}` : String(value);
}
