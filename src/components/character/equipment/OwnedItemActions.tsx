"use client";

import { ItemPanel } from "@/components/character/equipment/ItemPanel";
import { ActionNoticeBar } from "@/components/game/ActionNoticeBar";
import type { EquipmentSession } from "@/modules/character/hooks/useEquipment";
import type { OwnedSelection } from "@/modules/character/hooks/useOwnedSelection";

type OwnedItemActionsProps = { session: EquipmentSession; selected: OwnedSelection | null; onClose: () => void };

export function OwnedItemActions({ session, selected, onClose }: OwnedItemActionsProps) {
  const { pending, notice, equip, unequip, sell } = session;

  return (
    <div className="flex flex-col gap-3 empty:hidden">
      <ActionNoticeBar notice={notice} />
      {selected ? (
        <ItemPanel
          key={selected.item.id}
          item={selected.item}
          worn={selected.worn}
          pending={pending === selected.item.id}
          onEquip={(item) => void equip(item).then(onClose)}
          onUnequip={(item) => void unequip(item).then(onClose)}
          onSell={(item) => void sell(item).then(onClose)}
          onClose={onClose}
        />
      ) : null}
    </div>
  );
}
