"use client";

import { useCallback, useState } from "react";
import type { ItemSource } from "@/modules/character/backpack";
import type { CharacterSheet } from "@/modules/character/characterSheet";
import type { Item } from "@/modules/character/item";

export type OwnedSelection = { item: Item; source: ItemSource };

export type OwnedSelectionSession = {
  selected: OwnedSelection | null;
  select: (source: ItemSource) => void;
  clear: () => void;
};

export function findOwned(character: CharacterSheet, source: ItemSource | null): OwnedSelection | null {
  if (!source) return null;
  const item = source.type === "slot" ? character.equipment[source.slot] : (character.backpack[source.index] ?? null);
  return item ? { item, source } : null;
}

export function useOwnedSelection(character: CharacterSheet): OwnedSelectionSession {
  const [source, setSource] = useState<ItemSource | null>(null);
  const select = useCallback((picked: ItemSource) => setSource(picked), []);
  const clear = useCallback(() => setSource(null), []);

  return { selected: findOwned(character, source), select, clear };
}
