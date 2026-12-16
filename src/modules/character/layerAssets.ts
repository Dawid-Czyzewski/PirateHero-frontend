import type { Appearance } from "@/modules/character/appearance";
import type { StatKey } from "@/modules/character/characterSheet";
import type { EquipmentSlot, ItemTier } from "@/modules/character/equipment";
import type { Item } from "@/modules/character/item";

export const LAYER_STACK = ["skin", "tattoo", "beard", "face", "hair"] as const;

export type CharacterLayer = (typeof LAYER_STACK)[number];

const PART_FILE: Record<CharacterLayer, string> = {
  skin: "cialo",
  tattoo: "tatuaz",
  face: "twarz",
  beard: "broda",
  hair: "wlosy",
};

export function layerFileIndex(variant: number): number {
  return variant + 1;
}

export function characterLayerSrc(layer: CharacterLayer, variant: number): string {
  return `/character/${PART_FILE[layer]}-${layerFileIndex(variant)}.webp`;
}

export function appearanceLayerSrc(appearance: Appearance, layer: CharacterLayer): string {
  const variant = layer === "skin" ? appearance.skin : appearance[layer];
  return characterLayerSrc(layer, variant);
}

export const SCENE_BACKGROUND_SRC = "/character/tlo-sceny.webp";
export const CREATOR_HEADER = { src: "/character/naglowek.webp", width: 1200, height: 490 } as const;
export const SHEET_HEADER = { src: "/character/naglowek-postac.webp", width: 1460, height: 313 } as const;
export const TRAINING_HEADER = { src: "/character/naglowek-trening.webp", width: 904, height: 283 } as const;
export const OCTAGON_HEADER = { src: "/character/naglowek-oktagon.webp", width: 1147, height: 330 } as const;
export const SHOP_HEADER = { src: "/character/naglowek-sklep.webp", width: 1033, height: 343 } as const;
export const QUESTS_HEADER = { src: "/character/naglowek-misje.webp", width: 819, height: 286 } as const;
export const QUEST_DONE_TITLE = { src: "/character/napis-misja-zaliczona.webp", width: 819, height: 399 } as const;
export const VICTORY_TITLE = { src: "/character/napis-wygrana.webp", width: 1111, height: 328 } as const;
export const DEFEAT_TITLE = { src: "/character/napis-przegrana.webp", width: 1419, height: 283 } as const;

export const CURRENCY_ICON_SRC = {
  onions: "/icons/ikona-cebuliony.png",
  goldTeeth: "/icons/ikona-zlote-zeby.png",
  energy: "/icons/ikona-kondycha.png",
  fightPoints: "/icons/ikona-punkty-walki.png",
  reach: "/icons/ikona-zasiegi.png",
  medals: "/icons/ikona-medale.png",
} as const;

export const STAT_ICON_SRC = {
  strength: "/icons/ikona-sila.png",
  endurance: "/icons/ikona-kondycja.png",
  technique: "/icons/ikona-technika.png",
  charisma: "/icons/ikona-charyzma.png",
  hp: "/icons/ikona-hp.png",
} as const satisfies Record<StatKey | "hp", string>;

export const EQUIPMENT_SLOT_SRC = "/icons/slot-ekwipunku.png";

export const LEVEL_ICON_SRC = "/icons/ikona-poziom.png";

const ITEM_SLOT_FILE: Record<EquipmentSlot, string> = {
  gloves: "rekawice",
  shorts: "spodenki",
  shoes: "buty",
  accessory: "dodatek",
};

export function itemIconSrc(slot: EquipmentSlot, tier: ItemTier): string {
  return `/icons/items/item-${ITEM_SLOT_FILE[slot]}-${tier}.png`;
}

export function itemImageSrc(item: Pick<Item, "slot" | "tier">): string {
  return itemIconSrc(item.slot, item.tier);
}

export type CurrencyIconKey = keyof typeof CURRENCY_ICON_SRC;

export type StatIconKey = keyof typeof STAT_ICON_SRC;
