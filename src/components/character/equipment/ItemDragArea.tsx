"use client";

import Image from "next/image";
import type { ReactNode } from "react";
import { DROP_ZONE } from "@/components/character/equipment/dragStyles";
import { TIER_FRAME } from "@/components/character/equipment/itemTier";
import { GameIcon } from "@/components/game/GameIcon";
import { ItemDragContext, useDropTarget, useItemDragSession } from "@/modules/character/hooks/ItemDragContext";
import { useItemDrag } from "@/modules/character/hooks/useItemDrag";
import { isOwned, type DropAction, type Inventory } from "@/modules/character/itemDrag";
import type { Item } from "@/modules/character/item";
import { CURRENCY_ICON_SRC, itemImageSrc } from "@/modules/character/layerAssets";

type ItemDragAreaProps = { inventory: Inventory; onDrop: (action: DropAction) => void; children: ReactNode };

const SELL_TARGET = { kind: "sell" } as const;

function DragGhost({ item }: { item: Item | null }) {
  const session = useItemDragSession();

  return (
    <div
      ref={session?.ghostRef}
      aria-hidden="true"
      hidden={!item}
      className={`pointer-events-none fixed top-0 left-0 z-[90] size-20 border-2 bg-black/70 shadow-[0_10px_28px_rgb(0_0_0/0.75)] ${item ? TIER_FRAME[item.tier] : ""}`}
    >
      {item ? <Image src={itemImageSrc(item)} alt="" fill sizes="80px" className="object-contain p-2" /> : null}
    </div>
  );
}

function SellZone({ item }: { item: Item }) {
  const target = useDropTarget(SELL_TARGET);

  return (
    <div
      {...target}
      className={`${DROP_ZONE} fixed inset-x-3 top-[calc(4.5rem+env(safe-area-inset-top))] z-[85] flex min-h-14 items-center justify-center gap-2 border-2 border-dashed border-blood bg-[#14060a]/95 px-4 font-display text-xl tracking-wider text-white shadow-[0_8px_24px_rgb(0_0_0/0.7)] desk:inset-x-auto desk:top-20 desk:left-1/2 desk:w-[26rem] desk:-translate-x-1/2`}
    >
      Sprzedaj za
      <GameIcon src={CURRENCY_ICON_SRC.onions} size={28} />
      <span className="text-gold-light tabular-nums">{item.sellPrice}</span>
    </div>
  );
}

function DragOverlay() {
  const session = useItemDragSession();
  const source = session?.drag?.source ?? null;

  return (
    <>
      {source && isOwned(source) ? <SellZone item={source.item} /> : null}
      <DragGhost item={source?.item ?? null} />
    </>
  );
}

export function ItemDragArea({ inventory, onDrop, children }: ItemDragAreaProps) {
  const session = useItemDrag(inventory, onDrop);

  return (
    <ItemDragContext value={session}>
      {children}
      <DragOverlay />
    </ItemDragContext>
  );
}
