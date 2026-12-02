"use client";

import { useState } from "react";
import { AvatarStage } from "@/components/character/avatar/AvatarStage";
import { BackpackCard } from "@/components/character/equipment/BackpackCard";
import { WornEquipmentOnStage, WornEquipmentRow } from "@/components/character/equipment/WornEquipment";
import { GameScreenShell } from "@/components/game/GameScreenShell";
import { ScreenAlert } from "@/components/game/ScreenAlert";
import { StageLayout } from "@/components/game/StageLayout";
import { ShopBalance } from "@/components/shop/ShopBalance";
import { ShopCounter } from "@/components/shop/ShopCounter";
import { ActionNoticeBar } from "@/components/game/ActionNoticeBar";
import type { CharacterSheet } from "@/modules/character/characterSheet";
import { useShopActions } from "@/modules/shop/hooks/useShopActions";
import { useShopOffer } from "@/modules/shop/hooks/useShopOffer";
import { isBackpackFull } from "@/modules/shop/shopOffer";

const TITLE =
  "block text-center font-display text-5xl leading-none tracking-wider text-white uppercase [text-shadow:0_4px_0_#7a0d16,0_0_22px_rgb(225_25_45/0.55)] desk:text-6xl";

export function ShopScreen({ character }: { character: CharacterSheet }) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const shop = useShopOffer();
  const { pending, notice, buy, reroll } = useShopActions(shop.replace);
  const backpackFull = isBackpackFull(character.backpack);

  return (
    <GameScreenShell>
      <StageLayout
        title={<span className={TITLE}>Sklep</span>}
        stage={
          <AvatarStage
            nick={character.nick}
            appearance={character.appearance}
            overlay={<WornEquipmentOnStage equipment={character.equipment} />}
            openTop
          />
        }
        panelClassName="gap-3"
      >
        <WornEquipmentRow equipment={character.equipment} />
        <ShopBalance onions={character.wallet.onions} />
        {backpackFull ? <ScreenAlert>Plecak jest pełny. Zrób miejsce w ekwipunku, zanim coś kupisz.</ScreenAlert> : null}
        <ActionNoticeBar notice={notice} />
        <ShopCounter
          state={shop.state}
          selectedId={selectedId}
          onions={character.wallet.onions}
          goldTeeth={character.wallet.goldTeeth}
          backpackFull={backpackFull}
          pending={pending}
          onSelect={(item) => setSelectedId(item.id)}
          onBuy={buy}
          onReroll={reroll}
          onReload={shop.reload}
        />
        <BackpackCard items={character.backpack} />
      </StageLayout>
    </GameScreenShell>
  );
}
