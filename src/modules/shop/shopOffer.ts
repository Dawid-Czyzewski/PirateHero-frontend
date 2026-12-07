import { isCount, isObject } from "@/lib/api/json";
import { BACKPACK_CAPACITY } from "@/modules/character/equipment";
import { parseItem, type Item } from "@/modules/character/item";

export type ShopOffer = { tiles: (Item | null)[]; freeRerollInSeconds: number; rerollCost: number };

export function withoutItem(offer: ShopOffer, itemId: string): ShopOffer {
  return { ...offer, tiles: offer.tiles.map((item) => (item?.id === itemId ? null : item)) };
}

export function isBackpackFull(backpack: readonly Item[]): boolean {
  return backpack.length >= BACKPACK_CAPACITY;
}

export function formatClock(totalSeconds: number): string {
  const seconds = Math.max(0, Math.ceil(totalSeconds));
  const parts = [Math.floor(seconds / 3600), Math.floor((seconds % 3600) / 60), seconds % 60];
  return parts.map((part) => String(part).padStart(2, "0")).join(":");
}

export function freeRerollLabel(seconds: number): string {
  return seconds === 0 ? "Darmowe odświeżenie" : `Darmowe za ${formatClock(seconds)}`;
}

export function parseShopOffer(body: unknown): ShopOffer | null {
  if (!isObject(body) || !isCount(body.freeRerollInSeconds) || !isCount(body.rerollCost)) return null;
  const raw: unknown = body.tiles;
  if (!Array.isArray(raw)) return null;
  const tiles = raw.map((tile: unknown) => (tile === null ? null : parseItem(tile)));
  if (tiles.some((tile, index) => tile === null && raw[index] !== null)) return null;
  return { tiles, freeRerollInSeconds: body.freeRerollInSeconds, rerollCost: body.rerollCost };
}
