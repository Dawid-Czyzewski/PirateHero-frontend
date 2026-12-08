"use client";

import { useCallback } from "react";
import type { ItemSource } from "@/modules/character/backpack";
import { equipItem, moveBackpackItem, sellItem, unequipItem } from "@/modules/character/equipmentApi";
import type { ActionNotice } from "@/modules/character/hooks/useCharacterAction";
import { useInventoryAction } from "@/modules/character/hooks/useInventoryAction";
import { equipping, moving, selling, unequipping } from "@/modules/character/inventoryChanges";
import type { Item } from "@/modules/character/item";

export type EquipmentSession = {
  notice: ActionNotice | null;
  equip: (item: Item, index: number) => Promise<void>;
  unequip: (item: Item, index?: number) => Promise<void>;
  move: (item: Item, from: number, to: number) => Promise<void>;
  sell: (item: Item, source: ItemSource) => Promise<void>;
};

export function useEquipment(): EquipmentSession {
  const { notice, perform } = useInventoryAction();

  const equip = useCallback(
    (item: Item, index: number) => perform({ change: equipping(index), request: () => equipItem(index), describe: () => `Założono: ${item.name}` }),
    [perform],
  );

  const unequip = useCallback(
    (item: Item, index?: number) =>
      perform({ change: unequipping(item.slot, index), request: () => unequipItem(item.slot, index), describe: () => `Zdjęto: ${item.name}` }),
    [perform],
  );

  const move = useCallback(
    (item: Item, from: number, to: number) =>
      perform({ change: moving(from, to), request: () => moveBackpackItem(from, to), describe: () => `Przeniesiono: ${item.name}` }),
    [perform],
  );

  const sell = useCallback(
    (item: Item, source: ItemSource) =>
      perform({ change: selling(source), request: () => sellItem(source), describe: ({ earned }) => `Sprzedano: ${item.name} za ${earned} Cebulionów` }),
    [perform],
  );

  return { notice, equip, unequip, move, sell };
}
