"use client";

import { DROP_ZONE } from "@/components/character/equipment/dragStyles";
import { ItemSlot } from "@/components/character/equipment/ItemSlot";
import type { ItemPicker } from "@/components/character/equipment/WornSlots";
import { SheetCard } from "@/components/character/sheet/SheetCard";
import { BACKPACK_CAPACITY, backpackPlaces } from "@/modules/character/equipment";
import { useDropTarget } from "@/modules/character/hooks/ItemDragContext";
import { itemSummary, type EquippedItems, type Item } from "@/modules/character/item";

const BACKPACK_TARGET = { kind: "backpack" } as const;

type BackpackCardProps = { items: readonly Item[]; equipment: EquippedItems; picker?: ItemPicker; onPreview?: (item: Item | null) => void };

export function BackpackCard({ items, equipment, picker, onPreview }: BackpackCardProps) {
  const usage = `${items.length}/${BACKPACK_CAPACITY}`;
  const drop = useDropTarget(BACKPACK_TARGET);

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
      <ul {...drop} className={`m-0 grid list-none grid-cols-3 gap-2 p-0 sm:grid-cols-6 sm:gap-2.5 ${DROP_ZONE}`}>
        {backpackPlaces().map((place) => {
          const item = items[place - 1] ?? null;
          return (
            <ItemSlot
              key={place}
              item={item}
              selected={item !== null && item.id === picker?.selectedId}
              onSelect={picker?.onSelect}
              onPreview={onPreview}
              origin="backpack"
              tooltip={item ? { price: "sell", worn: equipment[item.slot] } : undefined}
              description={`Plecak, miejsce ${place}: ${item ? itemSummary(item) : "puste"}`}
            />
          );
        })}
      </ul>
    </SheetCard>
  );
}
