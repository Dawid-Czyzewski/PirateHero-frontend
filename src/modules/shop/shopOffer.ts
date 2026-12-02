import { isCount, isObject } from "@/lib/api/json";
import { BACKPACK_CAPACITY } from "@/modules/character/equipment";
import { parseItem, type Item } from "@/modules/character/item";

export type ShopOffer = {
  tiles: (Item | null)[];
  secondsToRestock: number;
  rerollCost: number;
};

export function withoutItem(offer: ShopOffer, itemId: string): ShopOffer {
  return { ...offer, tiles: offer.tiles.map((item) => (item?.id === itemId ? null : item)) };
}

export function isBackpackFull(backpack: readonly Item[]): boolean {
  return backpack.length >= BACKPACK_CAPACITY;
}

export function purchaseBlockedHint(item: Item, onions: number, backpackFull: boolean): string | null {
  if (backpackFull) return "Plecak pełny";
  if (onions < item.price) return `Brakuje ${item.price - onions} Cebulionów`;
  return null;
}

export function restockLabel(seconds: number): string {
  const minutes = Math.ceil(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (hours === 0) return `Nowa dostawa za ${rest} min`;
  return rest === 0 ? `Nowa dostawa za ${hours} h` : `Nowa dostawa za ${hours} h ${rest} min`;
}

export function parseShopOffer(body: unknown): ShopOffer | null {
  if (!isObject(body) || !isCount(body.secondsToRestock) || !isCount(body.rerollCost)) return null;
  const raw: unknown = body.tiles;
  if (!Array.isArray(raw)) return null;
  const tiles = raw.map((tile: unknown) => (tile === null ? null : parseItem(tile)));
  if (tiles.some((tile, index) => tile === null && raw[index] !== null)) return null;
  return { tiles, secondsToRestock: body.secondsToRestock, rerollCost: body.rerollCost };
}
