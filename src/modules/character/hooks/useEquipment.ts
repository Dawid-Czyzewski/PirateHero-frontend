"use client";

import { useCallback } from "react";
import { equipItem, sellItem, unequipItem, type ItemSource } from "@/modules/character/equipmentApi";
import { useCharacterAction, type ActionNotice } from "@/modules/character/hooks/useCharacterAction";
import { useCharacterSheetSession } from "@/modules/character/hooks/CharacterSheetContext";
import type { CharacterSheet } from "@/modules/character/characterSheet";
import type { Item } from "@/modules/character/item";

export type EquipmentSession = {
  pending: string | null;
  notice: ActionNotice | null;
  equip: (item: Item) => Promise<void>;
  unequip: (item: Item) => Promise<void>;
  sell: (item: Item) => Promise<void>;
};

function sourceOf(character: CharacterSheet | null, item: Item): ItemSource | null {
  if (!character) return null;
  if (character.equipment[item.slot]?.id === item.id) return { type: "slot", slot: item.slot };
  const index = character.backpack.findIndex((packed) => packed.id === item.id);
  return index >= 0 ? { type: "backpack", index } : null;
}

export function useEquipment(): EquipmentSession {
  const { state, updateCharacter } = useCharacterSheetSession();
  const character = state.kind === "loaded" ? state.character : null;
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

  const sell = useCallback(
    async (item: Item) => {
      const source = sourceOf(character, item);
      if (!source) return;
      await run(item.id, () => sellItem(source), ({ character: updated, earned }) => {
        updateCharacter(() => updated);
        return `Sprzedano: ${item.name} za ${earned} Cebulionów`;
      });
    },
    [character, run, updateCharacter],
  );

  return { pending, notice, equip, unequip, sell };
}
