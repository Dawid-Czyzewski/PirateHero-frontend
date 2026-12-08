"use client";

import { AvatarStage } from "@/components/character/avatar/AvatarStage";
import { BackpackCard } from "@/components/character/equipment/BackpackCard";
import { ItemDragArea } from "@/components/character/equipment/ItemDragArea";
import { OwnedItemActions } from "@/components/character/equipment/OwnedItemActions";
import { WornEquipmentOnStage, WornEquipmentRow } from "@/components/character/equipment/WornEquipment";
import type { ItemPicker } from "@/components/character/equipment/WornSlots";
import { HealthCard } from "@/components/character/sheet/HealthCard";
import { ResourcesCard } from "@/components/character/sheet/ResourcesCard";
import { SHEET_PANEL, WIDE_CARD } from "@/components/character/sheet/sheetLayout";
import { SheetTitle } from "@/components/character/sheet/SheetTitle";
import { StatsCard } from "@/components/character/sheet/StatsCard";
import { GameScreenShell } from "@/components/game/GameScreenShell";
import { StageLayout } from "@/components/game/StageLayout";
import type { CharacterSheet } from "@/modules/character/characterSheet";
import { useEquipment } from "@/modules/character/hooks/useEquipment";
import { useOwnedSelection } from "@/modules/character/hooks/useOwnedSelection";
import { performDrop, type DropAction, type Inventory } from "@/modules/character/itemDrag";

export function CharacterSheetScreen({ character }: { character: CharacterSheet }) {
  const { selected, select, clear } = useOwnedSelection(character);
  const equipment = useEquipment();
  const picker: ItemPicker = { selected: selected?.source ?? null, onSelect: select };
  const inventory: Inventory = { onions: character.wallet.onions, backpack: character.backpack, equipment: character.equipment };
  const onDrop = (action: DropAction) => {
    clear();
    performDrop(action, equipment);
  };

  return (
    <GameScreenShell>
      <ItemDragArea inventory={inventory} onDrop={onDrop}>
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
          <div className={`${WIDE_CARD} empty:hidden`}>
            <OwnedItemActions session={equipment} selected={selected} onClose={clear} />
          </div>
          <div className={WIDE_CARD}>
            <HealthCard character={character} />
          </div>
          <StatsCard character={character} />
          <ResourcesCard stamina={character.stamina} fightPoints={character.fightPoints} wallet={character.wallet} />
          <div className={WIDE_CARD}>
            <BackpackCard backpack={character.backpack} equipment={character.equipment} picker={picker} />
          </div>
        </StageLayout>
      </ItemDragArea>
    </GameScreenShell>
  );
}
