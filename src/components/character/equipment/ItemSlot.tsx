"use client";

import Image from "next/image";
import { DRAG_SOURCE, DROP_ZONE } from "@/components/character/equipment/dragStyles";
import { TIER_FRAME } from "@/components/character/equipment/itemTier";
import { ItemTooltip, type ItemPrice } from "@/components/character/equipment/ItemTooltip";
import { Tooltip } from "@/components/ui/Tooltip";
import { useDragSource, useDropTarget } from "@/modules/character/hooks/ItemDragContext";
import type { Item } from "@/modules/character/item";
import type { DragSource, DropTarget } from "@/modules/character/itemDrag";
import { EQUIPMENT_SLOT_SRC, itemImageSrc } from "@/modules/character/layerAssets";

export type SlotTooltip = { price: ItemPrice; worn?: Item | null };

type ItemSlotProps = {
  description: string;
  item?: Item | null;
  tooltip?: SlotTooltip;
  selected?: boolean;
  onSelect?: () => void;
  onPreview?: (item: Item | null) => void;
  dragSource?: DragSource | null;
  dropTarget?: DropTarget;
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

type FilledSlotProps = Required<Pick<ItemSlotProps, "description" | "selected">> &
  Pick<ItemSlotProps, "tooltip" | "onSelect" | "onPreview" | "dragSource"> & { item: Item };

function FilledSlot({ item, description, tooltip, selected, onSelect, onPreview, dragSource }: FilledSlotProps) {
  const drag = useDragSource(dragSource ?? null);
  const frame = `${FRAME} ${DRAG_SOURCE} rounded-sm border-2 ${TIER_FRAME[item.tier]}`;

  return (
    <Tooltip
      content={<ItemTooltip item={item} price={tooltip?.price ?? "sell"} worn={tooltip?.worn} />}
      onOpenChange={(open) => onPreview?.(open ? item : null)}
    >
      {(trigger) =>
        onSelect ? (
          <button
            {...trigger}
            {...drag}
            type="button"
            className={`${frame} transition hover:brightness-125 aria-pressed:outline-3 aria-pressed:outline-offset-2 aria-pressed:outline-white`}
            aria-label={description}
            aria-pressed={selected}
            onClick={onSelect}
          >
            <SlotArt item={item} />
          </button>
        ) : (
          <span {...trigger} {...drag} role="img" tabIndex={0} aria-label={description} className={frame}>
            <SlotArt item={item} />
          </span>
        )
      }
    </Tooltip>
  );
}

export function ItemSlot({
  description,
  item = null,
  tooltip,
  selected = false,
  onSelect,
  onPreview,
  dragSource,
  dropTarget,
  caption,
  className = "",
}: ItemSlotProps) {
  const drop = useDropTarget(dropTarget ?? null);

  return (
    <li {...drop} className={`grid min-w-0 justify-items-center gap-1 text-center ${DROP_ZONE} ${className}`}>
      {item ? (
        <FilledSlot
          item={item}
          description={description}
          tooltip={tooltip}
          selected={selected}
          onSelect={onSelect}
          onPreview={onPreview}
          dragSource={dragSource}
        />
      ) : (
        <span className={FRAME}>
          <SlotArt item={null} />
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
