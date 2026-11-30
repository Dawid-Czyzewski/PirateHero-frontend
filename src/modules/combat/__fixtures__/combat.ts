import type { Fight } from "@/modules/combat/fight";
import type { Opponent } from "@/modules/combat/opponent";

export const KOSA: Opponent = {
  id: "01a1a3a0-0000-7000-8000-000000000001",
  nick: "Kosa",
  level: 1,
  medals: 0,
  maxHp: 15,
  stats: { strength: 1, endurance: 1, technique: 1, charisma: 1 },
  look: { face: 0, hair: 2, beard: 0, skin: 1, tattoo: 0 },
};

export const MLODY_WILK: Opponent = {
  id: "01a1a3a0-0000-7000-8000-000000000002",
  nick: "Młody Wilk",
  level: 2,
  medals: 20,
  maxHp: 20,
  stats: { strength: 2, endurance: 1, technique: 2, charisma: 1 },
  look: { face: 1, hair: 5, beard: 1, skin: 0, tattoo: 2 },
};

export const REKIN: Opponent = {
  id: "01a1a3a0-0000-7000-8000-000000000003",
  nick: "Rekin",
  level: 5,
  medals: 130,
  maxHp: 65,
  stats: { strength: 4, endurance: 4, technique: 3, charisma: 1 },
  look: { face: 4, hair: 3, beard: 5, skin: 1, tattoo: 4 },
};

export const DUEL_WITH_KOSA: Fight = {
  attacker: { name: "Cebulak", level: 1, strength: 1, endurance: 1, technique: 1, charisma: 1, maxHp: 15 },
  defender: { id: KOSA.id, look: KOSA.look, fighter: { name: "Kosa", level: 1, strength: 1, endurance: 1, technique: 1, charisma: 1, maxHp: 15 } },
  winner: "attacker",
  knockout: true,
  rounds: [
    { number: 1, striker: "attacker", damage: 3, attackerHp: 15, defenderHp: 12 },
    { number: 2, striker: "defender", damage: 3, attackerHp: 12, defenderHp: 12 },
  ],
  reward: { experience: 25, onions: 15, medals: 10 },
  level: { before: 1, after: 1 },
  medals: { before: 0, after: 10 },
  fightPointCost: 1,
};
