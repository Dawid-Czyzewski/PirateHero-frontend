import { BACKPACK_CAPACITY } from "@/modules/character/equipment";
import type { Item } from "@/modules/character/item";

export function backpackOf<T = Item>(...items: (T | null)[]): (T | null)[] {
  return Array.from({ length: BACKPACK_CAPACITY }, (_, index) => items[index] ?? null);
}
