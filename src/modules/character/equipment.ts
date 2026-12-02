export type EquipmentSlot = "gloves" | "shorts" | "shoes" | "accessory";

export type EquipmentSide = "left" | "right";

export const ITEM_TIERS = [1, 2, 3] as const;

export type ItemTier = (typeof ITEM_TIERS)[number];

export type EquipmentSlotDefinition = {
  slot: EquipmentSlot;
  label: string;
  side: EquipmentSide;
};

export const EQUIPMENT_SLOTS: readonly EquipmentSlotDefinition[] = [
  { slot: "gloves", label: "Rękawice", side: "left" },
  { slot: "shorts", label: "Spodenki", side: "left" },
  { slot: "shoes", label: "Buty", side: "right" },
  { slot: "accessory", label: "Dodatek", side: "right" },
];

export const BACKPACK_CAPACITY = 16;

export function slotsOnSide(side: EquipmentSide): readonly EquipmentSlotDefinition[] {
  return EQUIPMENT_SLOTS.filter((definition) => definition.side === side);
}

export function backpackPlaces(): readonly number[] {
  return Array.from({ length: BACKPACK_CAPACITY }, (_, index) => index + 1);
}
