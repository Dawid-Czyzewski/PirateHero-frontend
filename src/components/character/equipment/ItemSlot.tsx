import Image from "next/image";
import { TIER_FRAME } from "@/components/character/equipment/itemTier";
import type { Item } from "@/modules/character/item";
import { EQUIPMENT_SLOT_SRC, itemImageSrc } from "@/modules/character/layerAssets";

type ItemSlotProps = {
  description: string;
  item?: Item | null;
  selected?: boolean;
  onSelect?: (item: Item) => void;
  caption?: string;
  className?: string;
};

function SlotArt({ item }: { item: Item | null }) {
  return (
    <>
      <Image src={EQUIPMENT_SLOT_SRC} alt="" fill sizes="96px" className="object-contain opacity-85" />
      {item ? (
        <span className="absolute inset-[16%]">
          <Image src={itemImageSrc(item)} alt="" fill sizes="64px" className="object-contain drop-shadow-[0_2px_3px_rgb(0_0_0/0.7)]" />
        </span>
      ) : null}
    </>
  );
}

const FRAME = "relative block aspect-square w-full min-w-11";

export function ItemSlot({ description, item = null, selected = false, onSelect, caption, className = "" }: ItemSlotProps) {
  return (
    <li className={`grid min-w-0 justify-items-center gap-1 text-center ${className}`}>
      {item && onSelect ? (
        <button
          type="button"
          className={`${FRAME} rounded-sm border-2 ${TIER_FRAME[item.tier]} transition hover:brightness-125 aria-pressed:outline-3 aria-pressed:outline-offset-2 aria-pressed:outline-white`}
          aria-label={description}
          aria-pressed={selected}
          onClick={() => onSelect(item)}
        >
          <SlotArt item={item} />
        </button>
      ) : (
        <span className={`${FRAME} ${item ? `rounded-sm border-2 ${TIER_FRAME[item.tier]}` : ""}`}>
          <SlotArt item={item} />
          <span className="sr-only">{description}</span>
        </span>
      )}
      {caption ? (
        <span
          className="font-cond text-[0.85rem] leading-tight font-bold tracking-[.03em] [overflow-wrap:anywhere] text-[#c9c3bb] uppercase sm:text-sm"
          aria-hidden="true"
        >
          {caption}
        </span>
      ) : null}
    </li>
  );
}
