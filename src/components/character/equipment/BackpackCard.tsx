import Link from "next/link";
import { ItemSlot } from "@/components/character/equipment/ItemSlot";
import type { ItemPicker } from "@/components/character/equipment/WornSlots";
import { SheetCard } from "@/components/character/sheet/SheetCard";
import { BACKPACK_CAPACITY, backpackPlaces } from "@/modules/character/equipment";
import { itemSummary, type Item } from "@/modules/character/item";
import { SHOP_ROUTES } from "@/modules/shop/shopRoutes";

type BackpackCardProps = {
  items: readonly Item[];
  picker?: ItemPicker;
  showShopLink?: boolean;
};

const SHOP_LINK =
  "inline-flex min-h-11 -skew-x-12 items-center bg-blood px-4 font-display text-lg tracking-wider text-white transition hover:brightness-110";

export function BackpackCard({ items, picker, showShopLink = false }: BackpackCardProps) {
  const usage = `${items.length}/${BACKPACK_CAPACITY}`;

  return (
    <SheetCard
      id="sheet-backpack"
      title="Plecak"
      aside={
        <p className="m-0 mb-1.5 font-cond text-base font-bold text-gold-light tabular-nums">
          <span aria-hidden="true">{usage}</span>
          <span className="sr-only">
            Zajęte miejsca: {items.length} z {BACKPACK_CAPACITY}
          </span>
        </p>
      }
    >
      {showShopLink && items.length === 0 ? (
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3 border-l-4 border-gold/60 bg-black/50 px-3 py-2">
          <p className="m-0 font-cond text-base font-semibold text-white/85">Plecak jest pusty. Kup sprzęt, żeby wzmocnić zawodnika.</p>
          <Link href={SHOP_ROUTES.shop} className={SHOP_LINK}>
            <span className="inline-block skew-x-12">Do sklepu</span>
          </Link>
        </div>
      ) : null}
      <ul className="m-0 grid list-none grid-cols-4 gap-2 p-0 sm:grid-cols-8 sm:gap-2.5">
        {backpackPlaces().map((place) => {
          const item = items[place - 1] ?? null;
          return (
            <ItemSlot
              key={place}
              item={item}
              selected={item !== null && item.id === picker?.selectedId}
              onSelect={picker?.onSelect}
              description={`Plecak, miejsce ${place}: ${item ? itemSummary(item) : "puste"}`}
            />
          );
        })}
      </ul>
    </SheetCard>
  );
}
