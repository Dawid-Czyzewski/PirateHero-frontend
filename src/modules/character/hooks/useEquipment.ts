"use client";

import { useCallback } from "react";
import { equipItem, unequipItem } from "@/modules/character/equipmentApi";
import { useCharacterAction, type ActionNotice } from "@/modules/character/hooks/useCharacterAction";
import { useCharacterSheetSession } from "@/modules/character/hooks/CharacterSheetContext";
import type { Item } from "@/modules/character/item";

export type EquipmentSession = {
  pending: string | null;
  notice: ActionNotice | null;
  equip: (item: Item) => Promise<void>;
  unequip: (item: Item) => Promise<void>;
};

export function useEquipment(): EquipmentSession {
  const { updateCharacter } = useCharacterSheetSession();
  const { pending, notice, run } = useCharacterAction();

  const equip = useCallback(
    (item: Item) =>
      run(item.id, () => equipItem(item.id), ({ character }) => {
        updateCharacter(() => character);
        return `Założono: ${item.name}`;
      }),
    [run, updateCharacter],
  );

  const unequip = useCallback(
    (item: Item) =>
      run(item.id, () => unequipItem(item.slot), ({ character }) => {
        updateCharacter(() => character);
        return `Zdjęto: ${item.name}`;
      }),
    [run, updateCharacter],
  );

  return { pending, notice, equip, unequip };
}
