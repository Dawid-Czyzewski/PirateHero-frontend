import { ItemSlot } from "@/components/character/equipment/ItemSlot";
import type { EquipmentSlotDefinition } from "@/modules/character/equipment";
import { itemSummary, type EquippedItems, type Item } from "@/modules/character/item";

export type ItemPicker = { selectedId: string | null; onSelect: (item: Item) => void };

type WornSlotsProps = { slots: readonly EquipmentSlotDefinition[]; equipment: EquippedItems; picker?: ItemPicker; className: string; slotClassName?: string };

export function WornSlots({ slots, equipment, picker, className, slotClassName }: WornSlotsProps) {
  return (
    <ul className={`m-0 list-none p-0 ${className}`}>
      {slots.map(({ slot, label }) => {
        const item = equipment[slot];
        return (
          <ItemSlot
            key={slot}
            caption={label}
            item={item}
            selected={item !== null && item.id === picker?.selectedId}
            onSelect={picker?.onSelect}
            tooltip={{ price: "sell" }}
            origin="slot"
            dropTarget={{ kind: "slot", slot }}
            description={`${label}: ${item ? itemSummary(item) : "pusty slot"}`}
            className={slotClassName}
          />
        );
      })}
    </ul>
  );
}
