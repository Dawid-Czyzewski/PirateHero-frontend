import Image from "next/image";
import { TIER_FRAME } from "@/components/character/equipment/itemTier";
import { itemSummary, type Item } from "@/modules/character/item";
import { itemImageSrc } from "@/modules/character/layerAssets";

type ShopTilesProps = {
  tiles: readonly (Item | null)[];
  selectedId: string | null;
  onSelect: (item: Item) => void;
};

const TILE = "relative grid aspect-square w-full place-items-center border-2 bg-black/55 transition";

export function ShopTiles({ tiles, selectedId, onSelect }: ShopTilesProps) {
  return (
    <ul className="m-0 grid list-none grid-cols-3 gap-2 p-0 sm:gap-3" aria-label="Oferta sklepu">
      {tiles.map((item, index) => (
        <li key={item?.id ?? `sold-${index}`} className="min-w-0">
          {item ? (
            <button
              type="button"
              aria-pressed={item.id === selectedId}
              aria-label={itemSummary(item)}
              className={`${TILE} ${TIER_FRAME[item.tier]} hover:brightness-125 aria-pressed:bg-blood/25 aria-pressed:outline-3 aria-pressed:outline-offset-2 aria-pressed:outline-white`}
              onClick={() => onSelect(item)}
            >
              <span className="relative block size-[72%]">
                <Image src={itemImageSrc(item)} alt="" fill sizes="(max-width: 640px) 25vw, 120px" className="object-contain drop-shadow-[0_2px_3px_rgb(0_0_0/0.7)]" />
              </span>
            </button>
          ) : (
            <span className={`${TILE} border-dashed border-white/15 font-cond text-xs font-bold tracking-[.08em] text-white/40 uppercase`}>Sprzedane</span>
          )}
        </li>
      ))}
    </ul>
  );
}
