"use client";

import { useRef } from "react";
import { TIER_FRAME, TIER_TEXT } from "@/components/character/equipment/itemTier";
import { GameIcon } from "@/components/game/GameIcon";
import { bonusLabel, slotLabel, TIER_LABEL, type Item } from "@/modules/character/item";
import { itemImageSrc, STAT_ICON_SRC } from "@/modules/character/layerAssets";
import { usePopover } from "@/lib/ui/usePopover";

type ItemPanelProps = {
  item: Item;
  worn: boolean;
  pending: boolean;
  onEquip: (item: Item) => void;
  onUnequip: (item: Item) => void;
  onSell: (item: Item) => void;
  onClose: () => void;
};

const ACTION =
  "min-h-11 flex-1 -skew-x-12 bg-blood px-4 py-2 font-display text-xl tracking-wider text-white transition enabled:hover:brightness-110 disabled:cursor-wait disabled:opacity-60";
const CLOSE = "min-h-11 border border-white/25 bg-black/60 px-4 font-cond text-base font-bold tracking-[.08em] text-white/85 uppercase hover:bg-black/80";

export function ItemPanel({ item, worn, pending, onEquip, onUnequip, onSell, onClose }: ItemPanelProps) {
  const panel = useRef<HTMLElement>(null);
  usePopover(panel, onClose);
  const titleId = `item-panel-${item.id}`;

  return (
    <section
      ref={panel}
      role="dialog"
      aria-labelledby={titleId}
      tabIndex={-1}
      className={`fl-card flex flex-col gap-3 border-2 px-4 py-3 outline-none ${TIER_FRAME[item.tier]}`}
    >
      <div className="flex min-w-0 items-center gap-3">
        <span className={`grid size-16 shrink-0 place-items-center border bg-black/50 ${TIER_FRAME[item.tier]}`}>
          <GameIcon src={itemImageSrc(item)} size={48} />
        </span>
        <div className="min-w-0">
          <h2 id={titleId} className="m-0 font-cond text-xl leading-tight font-bold tracking-[.04em] text-white uppercase">
            {item.name}
          </h2>
          <p className={`m-0 font-cond text-sm font-bold tracking-[.1em] uppercase ${TIER_TEXT[item.tier]}`}>
            {slotLabel(item.slot)} · {TIER_LABEL[item.tier]}
          </p>
          <p className="m-0 mt-1 flex items-center gap-1.5 font-cond text-lg font-bold text-white">
            <GameIcon src={STAT_ICON_SRC[item.bonus.stat]} size={24} />
            {bonusLabel(item.bonus)}
          </p>
        </div>
      </div>
      <div className="flex flex-wrap gap-3">
        <button type="button" className={ACTION} disabled={pending} onClick={() => (worn ? onUnequip(item) : onEquip(item))}>
          <span className="inline-block skew-x-12">{worn ? "Zdejmij" : "Załóż"}</span>
        </button>
        <button type="button" className={CLOSE} disabled={pending} onClick={() => onSell(item)}>
          Sprzedaj za {item.sellPrice}
        </button>
        <button type="button" className={CLOSE} onClick={onClose}>
          Zamknij
        </button>
      </div>
    </section>
  );
}
