import { BACKPACK_CAPACITY, type EquipmentSlot } from "@/modules/character/equipment";
import { parseItem, type Item } from "@/modules/character/item";

export type Backpack = readonly (Item | null)[];

export type ItemSource = { type: "backpack"; index: number } | { type: "slot"; slot: EquipmentSlot };

export type PurchaseTarget = { type: "backpack"; index?: number } | { type: "slot"; slot: EquipmentSlot };

export const EMPTY_BACKPACK: Backpack = Array.from({ length: BACKPACK_CAPACITY }, () => null);

export function parseBackpack(value: unknown): Backpack | null {
  if (!Array.isArray(value) || value.length !== BACKPACK_CAPACITY) return null;
  const places = value.map((place: unknown) => (place === null ? null : parseItem(place)));
  return places.every((place, index) => place !== null || value[index] === null) ? places : null;
}

export function backpackItems(backpack: Backpack): Item[] {
  return backpack.filter((item) => item !== null);
}

export function firstFreePlace(backpack: Backpack): number | null {
  const index = backpack.indexOf(null);
  return index >= 0 ? index : null;
}

export function isBackpackFull(backpack: Backpack): boolean {
  return firstFreePlace(backpack) === null;
}

export function sameSource(first: ItemSource | null, second: ItemSource | null): boolean {
  if (!first || !second) return false;
  return first.type === "backpack" ? second.type === "backpack" && first.index === second.index : second.type === "slot" && first.slot === second.slot;
}
