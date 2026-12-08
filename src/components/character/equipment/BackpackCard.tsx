"use client";

import { ItemSlot } from "@/components/character/equipment/ItemSlot";
import type { ItemPicker } from "@/components/character/equipment/WornSlots";
import { SheetCard } from "@/components/character/sheet/SheetCard";
import { backpackItems, sameSource, type Backpack, type ItemSource } from "@/modules/character/backpack";
import { BACKPACK_CAPACITY } from "@/modules/character/equipment";
import { itemSummary, type EquippedItems, type Item } from "@/modules/character/item";

type BackpackCardProps = { backpack: Backpack; equipment: EquippedItems; picker?: ItemPicker; onPreview?: (item: Item | null) => void };

export function BackpackCard({ backpack, equipment, picker, onPreview }: BackpackCardProps) {
  const taken = backpackItems(backpack).length;
  const usage = `${taken}/${BACKPACK_CAPACITY}`;

  return (
    <SheetCard
      id="sheet-backpack"
      title="Plecak"
      aside={
        <p className="m-0 mb-1.5 font-cond text-base font-bold text-gold-light tabular-nums">
          <span aria-hidden="true">{usage}</span>
          <span className="sr-only">
            Zajęte miejsca: {taken} z {BACKPACK_CAPACITY}
          </span>
        </p>
      }
    >
      <ul className="m-0 grid list-none grid-cols-3 gap-2 p-0 sm:grid-cols-6 sm:gap-2.5">
        {backpack.map((item, index) => {
          const source: ItemSource = { type: "backpack", index };
          return (
            <ItemSlot
              key={index}
              item={item}
              selected={item !== null && sameSource(picker?.selected ?? null, source)}
              onSelect={picker ? () => picker.onSelect(source) : undefined}
              onPreview={onPreview}
              dragSource={item ? { origin: "backpack", item, index } : null}
              dropTarget={{ kind: "backpack", index }}
              tooltip={item ? { price: "sell", worn: equipment[item.slot] } : undefined}
              description={`Plecak, miejsce ${index + 1}: ${item ? itemSummary(item) : "puste"}`}
            />
          );
        })}
      </ul>
    </SheetCard>
  );
}
