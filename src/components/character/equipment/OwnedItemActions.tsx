"use client";

import { ItemPanel } from "@/components/character/equipment/ItemPanel";
import { ActionNoticeBar } from "@/components/game/ActionNoticeBar";
import type { EquipmentSession } from "@/modules/character/hooks/useEquipment";
import type { OwnedSelection } from "@/modules/character/hooks/useOwnedSelection";

type OwnedItemActionsProps = { session: EquipmentSession; selected: OwnedSelection | null; onClose: () => void };

export function OwnedItemActions({ session, selected, onClose }: OwnedItemActionsProps) {
  const { notice, equip, unequip, sell } = session;
  const source = selected?.source ?? null;

  return (
    <div className="flex flex-col gap-3 empty:hidden">
      <ActionNoticeBar notice={notice} />
      {selected && source ? (
        <ItemPanel
          key={source.type === "slot" ? source.slot : source.index}
          item={selected.item}
          worn={source.type === "slot"}
          onEquip={(item) => {
            onClose();
            if (source.type === "backpack") void equip(item, source.index);
          }}
          onUnequip={(item) => {
            onClose();
            void unequip(item);
          }}
          onSell={(item) => {
            onClose();
            void sell(item, source);
          }}
          onClose={onClose}
        />
      ) : null}
    </div>
  );
}
