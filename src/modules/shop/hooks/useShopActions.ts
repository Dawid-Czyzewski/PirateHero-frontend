"use client";

import { useCallback } from "react";
import type { PurchaseTarget } from "@/modules/character/backpack";
import { useCharacterAction, type ActionNotice } from "@/modules/character/hooks/useCharacterAction";
import { useCharacterSheetSession } from "@/modules/character/hooks/CharacterSheetContext";
import { useInventoryAction } from "@/modules/character/hooks/useInventoryAction";
import { buying } from "@/modules/character/inventoryChanges";
import type { Item } from "@/modules/character/item";
import type { ShopOfferSession } from "@/modules/shop/hooks/useShopOffer";
import { purchaseItem, rerollShop } from "@/modules/shop/shopApi";
import { withoutItem } from "@/modules/shop/shopOffer";

export const REROLL_ACTION = "reroll";

export type ShopActionsSession = {
  pending: string | null;
  purchaseNotice: ActionNotice | null;
  rerollNotice: ActionNotice | null;
  buy: (item: Item, target?: PurchaseTarget) => void;
  reroll: () => void;
};

type ShopControls = Pick<ShopOfferSession, "replace" | "reload">;

export function useShopActions({ replace, reload }: ShopControls): ShopActionsSession {
  const { refresh } = useCharacterSheetSession();
  const { pending, notice: rerollNotice, run } = useCharacterAction();
  const { notice: purchaseNotice, perform } = useInventoryAction();

  const buy = useCallback(
    (item: Item, target: PurchaseTarget = { type: "backpack" }) => {
      replace((offer) => withoutItem(offer, item.id));
      void perform({
        change: buying(item, target),
        request: () => purchaseItem(item.id, target),
        describe: () => (target.type === "backpack" ? `Kupiono: ${item.name}` : `Kupiono i założono: ${item.name}`),
        onFailure: reload,
      });
    },
    [perform, reload, replace],
  );

  const reroll = useCallback(
    () =>
      void run(REROLL_ACTION, rerollShop, ({ offer }) => {
        replace(() => offer);
        refresh();
        return "Nowy towar w sklepie";
      }),
    [refresh, replace, run],
  );

  return { pending, purchaseNotice, rerollNotice, buy, reroll };
}
