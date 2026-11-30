import { countsOf, isCount, isObject } from "@/lib/api/json";
import { parseAppearance, parseStats } from "@/modules/character/parseCharacterSheet";
import type { Fight, FighterSide, FighterSummary, FightReward, FightRound } from "@/modules/combat/fight";

function isSide(value: unknown): value is FighterSide {
  return value === "attacker" || value === "defender";
}

function fighterOf(value: unknown): FighterSummary | null {
  if (!isObject(value)) return null;
  const { name, level, maxHp } = value;
  const stats = parseStats(value);
  if (typeof name !== "string" || !isCount(level) || !isCount(maxHp) || maxHp < 1 || !stats) return null;
  return { name, level, maxHp, ...stats };
}

function roundOf(value: unknown): FightRound | null {
  const round = countsOf(value, ["number", "damage", "attackerHp", "defenderHp"] as const);
  if (!round || !isObject(value) || !isSide(value.striker)) return null;
  return { ...round, striker: value.striker };
}

function roundsOf(value: unknown): FightRound[] | null {
  if (!Array.isArray(value) || value.length === 0) return null;
  const rounds = value.map(roundOf);
  return rounds.every((round): round is FightRound => round !== null) ? rounds : null;
}

function defenderOf(value: unknown): Fight["defender"] | null {
  if (!isObject(value) || typeof value.id !== "string") return null;
  const look = parseAppearance(value.look);
  const fighter = fighterOf(value.fighter);
  return look && fighter ? { id: value.id, look, fighter } : null;
}

function rewardOf(value: unknown): FightReward | null {
  const reward = countsOf(value, ["experience", "onions"] as const);
  if (!reward || !isObject(value)) return null;
  const { medals } = value;
  return typeof medals === "number" && Number.isInteger(medals) ? { ...reward, medals } : null;
}

export function parseFight(body: unknown): Fight | null {
  if (!isObject(body) || !isSide(body.winner) || typeof body.knockout !== "boolean" || !isCount(body.fightPointCost)) return null;

  const attacker = fighterOf(body.attacker);
  const defender = defenderOf(body.defender);
  const rounds = roundsOf(body.rounds);
  const reward = rewardOf(body.reward);
  const level = countsOf(body.level, ["before", "after"] as const);
  const medals = countsOf(body.medals, ["before", "after"] as const);
  if (!attacker || !defender || !rounds || !reward || !level || !medals) return null;

  return { attacker, defender, winner: body.winner, knockout: body.knockout, rounds, reward, level, medals, fightPointCost: body.fightPointCost };
}
