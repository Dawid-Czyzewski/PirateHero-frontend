import { ScreenAlert } from "@/components/game/ScreenAlert";
import { ShopItemDetails } from "@/components/shop/ShopItemDetails";
import { ShopRestock } from "@/components/shop/ShopRestock";
import { ShopTiles } from "@/components/shop/ShopTiles";
import type { Item } from "@/modules/character/item";
import { REROLL_ACTION } from "@/modules/shop/hooks/useShopActions";
import type { ShopOfferState } from "@/modules/shop/hooks/useShopOffer";
import { purchaseBlockedHint } from "@/modules/shop/shopOffer";

type ShopCounterProps = {
  state: ShopOfferState;
  selectedId: string | null;
  onions: number;
  goldTeeth: number;
  backpackFull: boolean;
  pending: string | null;
  onSelect: (item: Item) => void;
  onBuy: (item: Item) => void;
  onReroll: () => void;
  onReload: () => void;
};

const PLACEHOLDERS = ["a", "b", "c", "d", "e", "f"] as const;

function ShopCounterSkeleton() {
  return (
    <div role="status" aria-busy="true">
      <span className="sr-only">Wczytujemy towar…</span>
      <ul className="m-0 grid list-none grid-cols-3 gap-2 p-0 sm:gap-3" aria-hidden="true">
        {PLACEHOLDERS.map((id) => (
          <li key={id} className="aspect-square animate-pulse border-2 border-white/10 bg-white/5 motion-reduce:animate-none" />
        ))}
      </ul>
    </div>
  );
}

export function ShopCounter({ state, selectedId, onions, goldTeeth, backpackFull, pending, onSelect, onBuy, onReroll, onReload }: ShopCounterProps) {
  if (state.kind === "loading") return <ShopCounterSkeleton />;

  if (state.kind === "unavailable") {
    return (
      <ScreenAlert>
        <p className="m-0">Nie udało się wczytać sklepu.</p>
        <button type="button" className="mt-2 min-h-11 bg-blood px-4 font-display text-lg tracking-wider text-white hover:brightness-110" onClick={onReload}>
          Spróbuj ponownie
        </button>
      </ScreenAlert>
    );
  }

  const { offer } = state;
  const selected = offer.tiles.find((item) => item?.id === selectedId) ?? null;

  return (
    <div className="flex flex-col gap-3">
      <ShopRestock
        secondsToRestock={offer.secondsToRestock}
        rerollCost={offer.rerollCost}
        goldTeeth={goldTeeth}
        rerolling={pending === REROLL_ACTION}
        onReroll={onReroll}
      />
      <ShopTiles tiles={offer.tiles} selectedId={selected?.id ?? null} onSelect={onSelect} />
      <ShopItemDetails
        item={selected}
        blockedHint={selected ? purchaseBlockedHint(selected, onions, backpackFull) : null}
        buying={pending !== null && pending === selected?.id}
        onBuy={onBuy}
      />
    </div>
  );
}
