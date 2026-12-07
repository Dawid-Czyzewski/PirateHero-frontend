import { isCount, isObject } from "@/lib/api/json";
import { STATS, type StatKey } from "@/modules/character/characterSheet";
import { EQUIPMENT_SLOTS, ITEM_TIERS, type EquipmentSlot, type ItemTier } from "@/modules/character/equipment";

export type ItemBonus = { stat: StatKey; value: number };

export type Item = {
  id: string;
  slot: EquipmentSlot;
  tier: ItemTier;
  level: number;
  name: string;
  bonus: ItemBonus;
  price: number;
  sellPrice: number;
};

export type EquippedItems = Record<EquipmentSlot, Item | null>;

export const EMPTY_EQUIPMENT: EquippedItems = { gloves: null, shorts: null, shoes: null, accessory: null };

export const TIER_LABEL: Record<ItemTier, string> = {
  1: "Zwykły",
  2: "Rzadki",
  3: "Mistrzowski",
};

export function statLabel(stat: StatKey): string {
  return STATS.find(({ key }) => key === stat)?.label ?? stat;
}

export function bonusLabel({ stat, value }: ItemBonus): string {
  return `+${value} ${statLabel(stat)}`;
}

export function slotLabel(slot: EquipmentSlot): string {
  return EQUIPMENT_SLOTS.find((definition) => definition.slot === slot)?.label ?? slot;
}

export function bonusDifference(item: Item, worn: Item | null): number {
  return item.bonus.value - (worn?.bonus.value ?? 0);
}

export type StatPreview = { stat: StatKey; change: number };

export function statPreview(item: Item, equipment: EquippedItems): StatPreview | null {
  return equipment[item.slot]?.id === item.id ? null : { stat: item.bonus.stat, change: bonusDifference(item, equipment[item.slot]) };
}

export function itemSummary(item: Item): string {
  return `${item.name}, ${TIER_LABEL[item.tier].toLowerCase()}, ${bonusLabel(item.bonus)}`;
}

function isSlot(value: unknown): value is EquipmentSlot {
  return EQUIPMENT_SLOTS.some(({ slot }) => slot === value);
}

function isTier(value: unknown): value is ItemTier {
  return ITEM_TIERS.some((tier) => tier === value);
}

function isStat(value: unknown): value is StatKey {
  return STATS.some(({ key }) => key === value);
}

function bonusOf(value: unknown): ItemBonus | null {
  if (!isObject(value) || !isStat(value.stat) || !isCount(value.value) || value.value === 0) return null;
  return { stat: value.stat, value: value.value };
}

export function parseItem(value: unknown): Item | null {
  if (!isObject(value)) return null;
  const { id, slot, tier, level, name, price, sellPrice } = value;
  const bonus = bonusOf(value.bonus);
  if (typeof id !== "string" || typeof name !== "string" || !isSlot(slot) || !isTier(tier) || !bonus) return null;
  if (!isCount(level) || level === 0 || !isCount(price) || !isCount(sellPrice)) return null;
  return { id, slot, tier, level, name, bonus, price, sellPrice };
}

export function parseItemList(value: unknown): Item[] | null {
  if (!Array.isArray(value)) return null;
  const items = value.map(parseItem);
  return items.every((item) => item !== null) ? items : null;
}

export function parseEquipment(value: unknown): EquippedItems | null {
  if (!isObject(value)) return null;
  const equipment = { ...EMPTY_EQUIPMENT };
  for (const { slot } of EQUIPMENT_SLOTS) {
    const raw = value[slot];
    const item = raw === null ? null : parseItem(raw);
    if (raw !== null && (!item || item.slot !== slot)) return null;
    equipment[slot] = item;
  }
  return equipment;
}
