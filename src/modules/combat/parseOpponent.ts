import { isCount, isObject } from "@/lib/api/json";
import { parseAppearance, parseStats } from "@/modules/character/parseCharacterSheet";
import type { Opponent } from "@/modules/combat/opponent";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

export function parseOpponent(value: unknown): Opponent | null {
  if (!isObject(value)) return null;
  const { id, nick, level, medals, maxHp } = value;
  if (typeof id !== "string" || !UUID.test(id) || typeof nick !== "string" || nick.trim() === "") return null;
  if (!isCount(level) || level < 1 || !isCount(medals) || !isCount(maxHp) || maxHp < 1) return null;

  const stats = parseStats(value.stats);
  const look = parseAppearance(value.look);
  return stats && look ? { id, nick, level, medals, maxHp, stats, look } : null;
}

export function parseOpponentList(body: unknown): Opponent[] | null {
  if (!Array.isArray(body)) return null;
  const opponents = body.map(parseOpponent);
  return opponents.every((opponent): opponent is Opponent => opponent !== null) ? opponents : null;
}
