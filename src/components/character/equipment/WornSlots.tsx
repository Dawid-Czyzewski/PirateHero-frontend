import { ItemSlot } from "@/components/character/equipment/ItemSlot";
import { sameSource, type ItemSource } from "@/modules/character/backpack";
import type { EquipmentSlotDefinition } from "@/modules/character/equipment";
import { itemSummary, type EquippedItems } from "@/modules/character/item";

export type ItemPicker = { selected: ItemSource | null; onSelect: (source: ItemSource) => void };

type WornSlotsProps = { slots: readonly EquipmentSlotDefinition[]; equipment: EquippedItems; picker?: ItemPicker; className: string; slotClassName?: string };

export function WornSlots({ slots, equipment, picker, className, slotClassName }: WornSlotsProps) {
  return (
    <ul className={`m-0 list-none p-0 ${className}`}>
      {slots.map(({ slot, label }) => {
        const item = equipment[slot];
        const source: ItemSource = { type: "slot", slot };
        return (
          <ItemSlot
            key={slot}
            caption={label}
            item={item}
            selected={item !== null && sameSource(picker?.selected ?? null, source)}
            onSelect={picker ? () => picker.onSelect(source) : undefined}
            tooltip={{ price: "sell" }}
            dragSource={item ? { origin: "slot", item } : null}
            dropTarget={{ kind: "slot", slot }}
            description={`${label}: ${item ? itemSummary(item) : "pusty slot"}`}
            className={slotClassName}
          />
        );
      })}
    </ul>
  );
}
