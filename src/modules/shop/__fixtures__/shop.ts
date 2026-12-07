import type { Item } from "@/modules/character/item";
import type { ShopOffer } from "@/modules/shop/shopOffer";

export const HAND_WRAPS: Item = {
  id: "1-1",
  slot: "gloves",
  tier: 1,
  level: 2,
  name: "Bandaże bokserskie",
  bonus: { stat: "strength", value: 1 },
  price: 30,
  sellPrice: 7,
};

export const RED_GLOVES: Item = {
  id: "1-2",
  slot: "gloves",
  tier: 2,
  level: 2,
  name: "Czerwone rękawice treningowe",
  bonus: { stat: "strength", value: 2 },
  price: 80,
  sellPrice: 20,
};

export const OLD_SNEAKERS: Item = {
  id: "1-3",
  slot: "shoes",
  tier: 1,
  level: 2,
  name: "Stare tenisówki",
  bonus: { stat: "technique", value: 1 },
  price: 30,
  sellPrice: 7,
};

export const GOLD_CHAIN: Item = {
  id: "1-4",
  slot: "accessory",
  tier: 3,
  level: 2,
  name: "Gruby łańcuch",
  bonus: { stat: "charisma", value: 3 },
  price: 200,
  sellPrice: 50,
};

export const OFFER: ShopOffer = {
  tiles: [HAND_WRAPS, RED_GLOVES, OLD_SNEAKERS, GOLD_CHAIN, null, null],
  freeRerollInSeconds: 3 * 3600 + 20 * 60,
  rerollCost: 1,
};
