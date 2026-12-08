"use client";

import { useState } from "react";
import { AvatarStage } from "@/components/character/avatar/AvatarStage";
import { BackpackCard } from "@/components/character/equipment/BackpackCard";
import { ItemDragArea } from "@/components/character/equipment/ItemDragArea";
import { OwnedItemActions } from "@/components/character/equipment/OwnedItemActions";
import { WornEquipmentOnStage, WornEquipmentRow } from "@/components/character/equipment/WornEquipment";
import type { ItemPicker } from "@/components/character/equipment/WornSlots";
import { ActionNoticeBar } from "@/components/game/ActionNoticeBar";
import { GameScreenShell } from "@/components/game/GameScreenShell";
import { ScreenAlert } from "@/components/game/ScreenAlert";
import { StageLayout } from "@/components/game/StageLayout";
import { ShopCounter } from "@/components/shop/ShopCounter";
import { ShopStats } from "@/components/shop/ShopStats";
import { ShopTitle } from "@/components/shop/ShopTitle";
import { isBackpackFull } from "@/modules/character/backpack";
import type { CharacterSheet } from "@/modules/character/characterSheet";
import { useEquipment } from "@/modules/character/hooks/useEquipment";
import { useOwnedSelection } from "@/modules/character/hooks/useOwnedSelection";
import { performDrop, type DropAction, type Inventory } from "@/modules/character/itemDrag";
import { statPreview, type Item } from "@/modules/character/item";
import { useShopActions } from "@/modules/shop/hooks/useShopActions";
import { useShopOffer } from "@/modules/shop/hooks/useShopOffer";

export function ShopScreen({ character }: { character: CharacterSheet }) {
  const [previewed, setPreviewed] = useState<Item | null>(null);
  const owned = useOwnedSelection(character);
  const shop = useShopOffer();
  const { pending, purchaseNotice, rerollNotice, buy, reroll } = useShopActions(shop);
  const equipment = useEquipment();
  const backpackFull = isBackpackFull(character.backpack);
  const inventory: Inventory = { onions: character.wallet.onions, backpack: character.backpack, equipment: character.equipment };
  const picker: ItemPicker = { selected: owned.selected?.source ?? null, onSelect: owned.select };
  const onDrop = (action: DropAction) => {
    owned.clear();
    performDrop(action, { ...equipment, buy });
  };

  return (
    <GameScreenShell>
      <ItemDragArea inventory={inventory} onDrop={onDrop}>
        <StageLayout
          title={<ShopTitle />}
          stage={
            <AvatarStage
              nick={character.nick}
              appearance={character.appearance}
              overlay={<WornEquipmentOnStage equipment={character.equipment} picker={picker} />}
              openTop
            />
          }
          stageFooter={
            <div className="flex flex-col gap-3">
              <ShopStats character={character} preview={previewed ? statPreview(previewed, character.equipment) : null} />
              <BackpackCard backpack={character.backpack} equipment={character.equipment} picker={picker} onPreview={setPreviewed} />
            </div>
          }
          panelClassName="gap-3"
        >
          <WornEquipmentRow equipment={character.equipment} picker={picker} />
          {backpackFull ? <ScreenAlert>Plecak jest pełny. Sprzedaj coś, zanim kupisz kolejny przedmiot.</ScreenAlert> : null}
          <ActionNoticeBar notice={purchaseNotice} />
          <ActionNoticeBar notice={rerollNotice} />
          <OwnedItemActions session={equipment} selected={owned.selected} onClose={owned.clear} />
          <ShopCounter
            state={shop.state}
            equipment={character.equipment}
            goldTeeth={character.wallet.goldTeeth}
            pending={pending}
            onPreview={setPreviewed}
            onReroll={reroll}
            onReload={shop.reload}
          />
        </StageLayout>
      </ItemDragArea>
    </GameScreenShell>
  );
}
