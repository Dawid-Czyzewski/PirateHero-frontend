import { countsOf, isCount, isObject } from "@/lib/api/json";
import { APPEARANCE_PARTS, isValidVariant, type Appearance } from "@/modules/character/appearance";
import {
  CURRENCIES,
  STATS,
  type CharacterSheet,
  type CharacterStats,
  type Experience,
} from "@/modules/character/characterSheet";
import { parseBackpack } from "@/modules/character/backpack";
import { parseEquipment } from "@/modules/character/item";
import type { RegenPool } from "@/modules/character/regenPool";

export function parseAppearance(value: unknown): Appearance | null {
  const appearance = countsOf(value, APPEARANCE_PARTS.map(({ part }) => part));
  if (!appearance) return null;
  return APPEARANCE_PARTS.every(({ part }) => isValidVariant(part, appearance[part])) ? appearance : null;
}

export function parseStats(value: unknown): CharacterStats | null {
  return countsOf(value, STATS.map(({ key }) => key));
}

function experienceOf(value: unknown): Experience | null {
  const experience = countsOf(value, ["current", "required"] as const);
  if (!experience) return null;
  return experience.required > 0 && experience.current < experience.required ? experience : null;
}

function poolOf(value: unknown): RegenPool | null {
  const pool = countsOf(value, ["current", "max"] as const);
  if (!pool || !isObject(value) || pool.max === 0 || pool.current > pool.max) return null;
  const { nextPointInSeconds } = value;
  if (nextPointInSeconds !== null && !(isCount(nextPointInSeconds) && nextPointInSeconds > 0)) return null;
  return { ...pool, nextPointInSeconds };
}

function statBreakdownOf(value: unknown): { stats: CharacterStats; bonuses: CharacterStats } | null {
  if (!isObject(value)) return null;
  const rows = STATS.map(({ key }) => [key, countsOf(value[key], ["base", "items", "total"] as const)] as const);
  if (rows.some(([, row]) => !row || row.base + row.items !== row.total)) return null;
  const stat = (part: "base" | "items") => Object.fromEntries(rows.map(([key, row]) => [key, row?.[part] ?? 0])) as CharacterStats;
  return { stats: stat("base"), bonuses: stat("items") };
}

export function parseCharacterSheet(body: unknown): CharacterSheet | null {
  if (!isObject(body)) return null;
  const { id, nick, level, maxHp } = body;
  if (typeof id !== "string" || typeof nick !== "string" || !isCount(level) || !isCount(maxHp)) return null;

  const breakdown = statBreakdownOf(body.stats);
  const stats = breakdown?.stats ?? null;
  const bonuses = breakdown?.bonuses ?? null;
  const wallet = countsOf(body.wallet, CURRENCIES.map(({ key }) => key));
  const appearance = parseAppearance(body.appearance);
  const experience = experienceOf(body.experience);
  const stamina = poolOf(body.stamina);
  const fightPoints = poolOf(body.fightPoints);
  const equipment = parseEquipment(body.equipment);
  const backpack = parseBackpack(body.backpack);
  if (!stats || !bonuses || !wallet || !appearance || !experience || !stamina || !fightPoints || !equipment || !backpack) return null;

  return { id, nick, level, maxHp, experience, stamina, fightPoints, stats, bonuses, wallet, appearance, equipment, backpack };
}
