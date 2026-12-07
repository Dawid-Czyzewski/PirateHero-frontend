import { STATS, type CharacterStats } from "@/modules/character/characterSheet";

type SheetLike = { stats: CharacterStats; bonuses: CharacterStats };

export function characterResponse<T extends SheetLike>(sheet: T) {
  const { stats, bonuses, ...rest } = sheet;
  return {
    ...rest,
    stats: Object.fromEntries(STATS.map(({ key }) => [key, { base: stats[key], items: bonuses[key], total: stats[key] + bonuses[key] }])),
  };
}
