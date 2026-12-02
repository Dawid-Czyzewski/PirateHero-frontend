"use client";

import { useState } from "react";
import { AvatarStage } from "@/components/character/avatar/AvatarStage";
import { BackpackCard } from "@/components/character/equipment/BackpackCard";
import { ItemPanel } from "@/components/character/equipment/ItemPanel";
import { WornEquipmentOnStage, WornEquipmentRow } from "@/components/character/equipment/WornEquipment";
import type { ItemPicker } from "@/components/character/equipment/WornSlots";
import { HealthCard } from "@/components/character/sheet/HealthCard";
import { ResourcesCard } from "@/components/character/sheet/ResourcesCard";
import { SHEET_PANEL, WIDE_CARD } from "@/components/character/sheet/sheetLayout";
import { SheetTitle } from "@/components/character/sheet/SheetTitle";
import { StatsCard } from "@/components/character/sheet/StatsCard";
import { ActionNoticeBar } from "@/components/game/ActionNoticeBar";
import { GameScreenShell } from "@/components/game/GameScreenShell";
import { StageLayout } from "@/components/game/StageLayout";
import type { CharacterSheet } from "@/modules/character/characterSheet";
import { useEquipment } from "@/modules/character/hooks/useEquipment";
import type { Item } from "@/modules/character/item";

function findOwned(character: CharacterSheet, itemId: string | null): { item: Item; worn: boolean } | null {
  if (!itemId) return null;
  const worn = Object.values(character.equipment).find((item) => item?.id === itemId);
  if (worn) return { item: worn, worn: true };
  const packed = character.backpack.find((item) => item.id === itemId);
  return packed ? { item: packed, worn: false } : null;
}

export function CharacterSheetScreen({ character }: { character: CharacterSheet }) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const { pending, notice, equip, unequip } = useEquipment();
  const selected = findOwned(character, selectedId);
  const picker: ItemPicker = { selectedId: selected?.item.id ?? null, onSelect: (item) => setSelectedId(item.id) };
  const close = () => setSelectedId(null);

  return (
    <GameScreenShell>
      <StageLayout
        title={<SheetTitle />}
        stage={
          <AvatarStage
            nick={character.nick}
            appearance={character.appearance}
            overlay={<WornEquipmentOnStage equipment={character.equipment} picker={picker} />}
            openTop
          />
        }
        panelClassName={SHEET_PANEL}
      >
        <div className={WIDE_CARD}>
          <WornEquipmentRow equipment={character.equipment} picker={picker} />
        </div>
        <div className={`${WIDE_CARD} flex flex-col gap-3 empty:hidden`}>
          <ActionNoticeBar notice={notice} />
          {selected ? (
            <ItemPanel
              key={selected.item.id}
              item={selected.item}
              worn={selected.worn}
              pending={pending === selected.item.id}
              onEquip={(item) => void equip(item).then(close)}
              onUnequip={(item) => void unequip(item).then(close)}
              onClose={close}
            />
          ) : null}
        </div>
        <div className={WIDE_CARD}>
          <HealthCard maxHp={character.maxHp} />
        </div>
        <StatsCard stats={character.stats} bonuses={character.bonuses} />
        <ResourcesCard stamina={character.stamina} fightPoints={character.fightPoints} wallet={character.wallet} />
        <div className={WIDE_CARD}>
          <BackpackCard items={character.backpack} picker={picker} showShopLink />
        </div>
      </StageLayout>
    </GameScreenShell>
  );
}
