"use client";

import { useCallback, useState } from "react";
import type { CharacterSheet } from "@/modules/character/characterSheet";
import type { Item } from "@/modules/character/item";

export type OwnedSelection = { item: Item; worn: boolean };

export type OwnedSelectionSession = {
  selected: OwnedSelection | null;
  select: (item: Item) => void;
  clear: () => void;
};

export function findOwned(character: CharacterSheet, itemId: string | null): OwnedSelection | null {
  if (!itemId) return null;
  const worn = Object.values(character.equipment).find((item) => item?.id === itemId);
  if (worn) return { item: worn, worn: true };
  const packed = character.backpack.find((item) => item.id === itemId);
  return packed ? { item: packed, worn: false } : null;
}

export function useOwnedSelection(character: CharacterSheet): OwnedSelectionSession {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const select = useCallback((item: Item) => setSelectedId(item.id), []);
  const clear = useCallback(() => setSelectedId(null), []);

  return { selected: findOwned(character, selectedId), select, clear };
}
