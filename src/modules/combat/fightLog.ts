import type { Fight, FighterSide, FightRound } from "@/modules/combat/fight";

function nameOf(fight: Fight, side: FighterSide): string {
  return side === "attacker" ? fight.attacker.name : fight.defender.fighter.name;
}

export function describeRound(round: FightRound, fight: Fight): string {
  const striker = nameOf(fight, round.striker);
  const target = nameOf(fight, round.striker === "attacker" ? "defender" : "attacker");
  return `Runda ${round.number}: ${striker} → ${target}: -${round.damage}. HP: ${fight.attacker.name} ${round.attackerHp}, ${fight.defender.fighter.name} ${round.defenderHp}`;
}

export function isKnockoutBlow(round: FightRound, fight: Fight): boolean {
  return fight.knockout && round.number === fight.rounds[fight.rounds.length - 1]?.number;
}
