"use client";

import Image from "next/image";
import { DRAG_SOURCE } from "@/components/character/equipment/dragStyles";
import { TIER_FRAME } from "@/components/character/equipment/itemTier";
import { ItemTooltip } from "@/components/character/equipment/ItemTooltip";
import { Tooltip } from "@/components/ui/Tooltip";
import { useDragSource } from "@/modules/character/hooks/ItemDragContext";
import { itemSummary, type EquippedItems, type Item } from "@/modules/character/item";
import { itemImageSrc } from "@/modules/character/layerAssets";

type ShopTilesProps = { tiles: readonly (Item | null)[]; equipment: EquippedItems; pending: string | null; onPreview: (item: Item | null) => void };

const TILE = "relative grid aspect-square w-full place-items-center border-2 bg-black/55 transition";

type ShopTileProps = { item: Item; worn: Item | null; buying: boolean; onPreview: (item: Item | null) => void };

function ShopTile({ item, worn, buying, onPreview }: ShopTileProps) {
  const drag = useDragSource({ origin: "shop", item });

  return (
    <Tooltip content={<ItemTooltip item={item} price="buy" worn={worn} />} onOpenChange={(open) => onPreview(open ? item : null)}>
      {(trigger) => (
        <span
          {...trigger}
          {...drag}
          role="img"
          tabIndex={0}
          aria-label={itemSummary(item)}
          aria-busy={buying}
          className={`${TILE} ${DRAG_SOURCE} ${TIER_FRAME[item.tier]} cursor-grab hover:brightness-125 aria-busy:animate-pulse`}
        >
          <span className="relative block size-[72%]">
            <Image
              src={itemImageSrc(item)}
              alt=""
              fill
              sizes="(max-width: 640px) 30vw, 200px"
              className="object-contain drop-shadow-[0_2px_3px_rgb(0_0_0/0.7)]"
            />
          </span>
        </span>
      )}
    </Tooltip>
  );
}

export function ShopTiles({ tiles, equipment, pending, onPreview }: ShopTilesProps) {
  return (
    <ul className="m-0 grid w-full list-none grid-cols-3 gap-2 p-0 sm:gap-3" aria-label="Oferta sklepu">
      {tiles.map((item, index) => (
        <li key={item?.id ?? `sold-${index}`} className="min-w-0">
          {item ? (
            <ShopTile item={item} worn={equipment[item.slot]} buying={item.id === pending} onPreview={onPreview} />
          ) : (
            <span className={`${TILE} border-dashed border-white/10`}>
              <span className="sr-only">Pusty kafelek</span>
            </span>
          )}
        </li>
      ))}
    </ul>
  );
}
