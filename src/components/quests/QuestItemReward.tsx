"use client";

import Image from "next/image";
import { TIER_FRAME, TIER_TEXT } from "@/components/character/equipment/itemTier";
import { ItemTooltip } from "@/components/character/equipment/ItemTooltip";
import { Tooltip } from "@/components/ui/Tooltip";
import { bonusLabel, itemSummary, TIER_LABEL, type Item } from "@/modules/character/item";
import { itemImageSrc } from "@/modules/character/layerAssets";

type QuestItemRewardProps = { item: Item; worn: Item | null };

export function QuestItemReward({ item, worn }: QuestItemRewardProps) {
  return (
    <div className="flex min-w-0 items-center gap-3 text-left">
      <Tooltip content={<ItemTooltip item={item} price="sell" worn={worn} />}>
        {(trigger) => (
          <span
            {...trigger}
            role="img"
            tabIndex={0}
            aria-label={itemSummary(item)}
            className={`grid size-20 shrink-0 cursor-help place-items-center border-2 bg-black/55 transition hover:brightness-125 ${TIER_FRAME[item.tier]}`}
          >
            <span className="relative block size-[78%]">
              <Image src={itemImageSrc(item)} alt="" fill sizes="80px" className="object-contain drop-shadow-[0_2px_3px_rgb(0_0_0/0.7)]" />
            </span>
          </span>
        )}
      </Tooltip>
      <div className="min-w-0 font-cond" aria-hidden="true">
        <p className={`m-0 text-lg leading-tight font-bold [overflow-wrap:anywhere] ${TIER_TEXT[item.tier]}`}>{item.name}</p>
        <p className="m-0 text-sm font-bold text-white/70">{TIER_LABEL[item.tier]}</p>
        <p className="m-0 text-base font-bold text-white">{bonusLabel(item.bonus)}</p>
      </div>
    </div>
  );
}
