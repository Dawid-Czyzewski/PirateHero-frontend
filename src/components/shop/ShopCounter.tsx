import { ScreenAlert } from "@/components/game/ScreenAlert";
import { ShopRestock } from "@/components/shop/ShopRestock";
import { ShopTiles } from "@/components/shop/ShopTiles";
import type { EquippedItems, Item } from "@/modules/character/item";
import { REROLL_ACTION } from "@/modules/shop/hooks/useShopActions";
import type { ShopOfferState } from "@/modules/shop/hooks/useShopOffer";

type ShopCounterProps = {
  state: ShopOfferState;
  equipment: EquippedItems;
  goldTeeth: number;
  pending: string | null;
  onPreview: (item: Item | null) => void;
  onReroll: () => void;
  onReload: () => void;
};

const COUNTER_WIDTH = "mx-auto w-full desk:max-w-[min(100%,calc(100dvh-21rem))]";

const PLACEHOLDERS = ["a", "b", "c", "d", "e", "f", "g", "h", "i"] as const;

function ShopCounterSkeleton() {
  return (
    <div role="status" aria-busy="true" className={COUNTER_WIDTH}>
      <span className="sr-only">Wczytujemy towar…</span>
      <ul className="m-0 grid w-full list-none grid-cols-3 gap-2 p-0 sm:gap-3" aria-hidden="true">
        {PLACEHOLDERS.map((id) => (
          <li key={id} className="aspect-square animate-pulse border-2 border-white/10 bg-white/5 motion-reduce:animate-none" />
        ))}
      </ul>
    </div>
  );
}

export function ShopCounter({ state, equipment, goldTeeth, pending, onPreview, onReroll, onReload }: ShopCounterProps) {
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

  return (
    <div className={`flex flex-col gap-3 ${COUNTER_WIDTH}`}>
      <ShopRestock offer={offer} goldTeeth={goldTeeth} rerolling={pending === REROLL_ACTION} onReroll={onReroll} />
      <ShopTiles tiles={offer.tiles} equipment={equipment} pending={pending} onPreview={onPreview} />
    </div>
  );
}
