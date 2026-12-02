"use client";

import { useCallback } from "react";
import { useCharacterAction, type ActionNotice } from "@/modules/character/hooks/useCharacterAction";
import { useCharacterSheetSession } from "@/modules/character/hooks/CharacterSheetContext";
import type { Item } from "@/modules/character/item";
import { purchaseItem, rerollShop } from "@/modules/shop/shopApi";
import { withoutItem, type ShopOffer } from "@/modules/shop/shopOffer";

export const REROLL_ACTION = "reroll";

export type ShopActionsSession = {
  pending: string | null;
  notice: ActionNotice | null;
  buy: (item: Item) => void;
  reroll: () => void;
};

type ReplaceOffer = (update: (offer: ShopOffer) => ShopOffer) => void;

export function useShopActions(replaceOffer: ReplaceOffer): ShopActionsSession {
  const { refresh, updateCharacter } = useCharacterSheetSession();
  const { pending, notice, run } = useCharacterAction();

  const buy = useCallback(
    (item: Item) =>
      void run(item.id, () => purchaseItem(item.id), ({ character }) => {
        updateCharacter(() => character);
        replaceOffer((offer) => withoutItem(offer, item.id));
        return `Kupiono: ${item.name}`;
      }),
    [replaceOffer, run, updateCharacter],
  );

  const reroll = useCallback(
    () =>
      void run(REROLL_ACTION, rerollShop, ({ offer }) => {
        replaceOffer(() => offer);
        refresh();
        return "Nowy towar w sklepie";
      }),
    [refresh, replaceOffer, run],
  );

  return { pending, notice, buy, reroll };
}
