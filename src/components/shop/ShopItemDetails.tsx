import { GameIcon } from "@/components/game/GameIcon";
import { TIER_FRAME, TIER_TEXT } from "@/components/character/equipment/itemTier";
import { bonusLabel, TIER_LABEL, type Item } from "@/modules/character/item";
import { CURRENCY_ICON_SRC, itemImageSrc, STAT_ICON_SRC } from "@/modules/character/layerAssets";

type ShopItemDetailsProps = {
  item: Item | null;
  blockedHint: string | null;
  buying: boolean;
  onBuy: (item: Item) => void;
};

const BUY_BUTTON = [
  "min-h-11 w-full -skew-x-12 bg-blood px-4 py-2 font-display text-xl tracking-wider text-white transition",
  "enabled:hover:brightness-110 enabled:active:translate-y-px disabled:cursor-not-allowed disabled:bg-white/12 disabled:text-white/50",
].join(" ");

export function ShopItemDetails({ item, blockedHint, buying, onBuy }: ShopItemDetailsProps) {
  if (!item) {
    return (
      <p className="fl-card m-0 px-4 py-5 text-center font-cond text-base font-semibold text-white/70">
        Wybierz przedmiot z oferty, żeby zobaczyć szczegóły.
      </p>
    );
  }

  const hintId = `shop-hint-${item.id}`;

  return (
    <section className={`fl-card flex flex-col gap-3 border-2 px-4 py-3 ${TIER_FRAME[item.tier]}`} aria-labelledby="shop-item-name" aria-live="polite">
      <div className="flex min-w-0 items-center gap-3">
        <span className={`grid size-16 shrink-0 place-items-center border bg-black/50 ${TIER_FRAME[item.tier]}`}>
          <GameIcon src={itemImageSrc(item)} size={48} />
        </span>
        <div className="min-w-0">
          <h2 id="shop-item-name" className="m-0 font-cond text-xl leading-tight font-bold tracking-[.04em] text-white uppercase">
            {item.name}
          </h2>
          <p className={`m-0 font-cond text-sm font-bold tracking-[.1em] uppercase ${TIER_TEXT[item.tier]}`}>
            {TIER_LABEL[item.tier]} · poziom {item.level}
          </p>
        </div>
      </div>
      <dl className="m-0 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 font-cond text-lg font-bold text-white">
        <div className="flex items-center gap-1.5">
          <dt className="sr-only">Bonus</dt>
          <GameIcon src={STAT_ICON_SRC[item.bonus.stat]} size={24} />
          <dd className="m-0">{bonusLabel(item.bonus)}</dd>
        </div>
        <div className="flex items-center gap-1.5 text-gold-light">
          <dt className="sr-only">Cena</dt>
          <GameIcon src={CURRENCY_ICON_SRC.onions} size={24} />
          <dd className="m-0 tabular-nums">{item.price}</dd>
        </div>
      </dl>
      <button
        type="button"
        className={BUY_BUTTON}
        aria-label={`Kup: ${item.name}`}
        aria-describedby={blockedHint ? hintId : undefined}
        disabled={buying || blockedHint !== null}
        onClick={() => onBuy(item)}
      >
        <span className="inline-block skew-x-12">{buying ? "Kupuję…" : "Kup"}</span>
      </button>
      {blockedHint ? (
        <p id={hintId} className="m-0 text-center font-cond text-sm font-semibold text-white/70">
          {blockedHint}
        </p>
      ) : null}
    </section>
  );
}
