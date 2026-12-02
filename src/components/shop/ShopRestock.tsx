import { GameIcon } from "@/components/game/GameIcon";
import { CURRENCY_ICON_SRC } from "@/modules/character/layerAssets";
import { restockLabel } from "@/modules/shop/shopOffer";

type ShopRestockProps = {
  secondsToRestock: number;
  rerollCost: number;
  goldTeeth: number;
  rerolling: boolean;
  onReroll: () => void;
};

const REROLL_BUTTON = [
  "flex min-h-11 items-center gap-2 border border-gold/50 bg-black/60 px-3 font-cond text-base font-bold tracking-[.06em] text-gold uppercase",
  "enabled:hover:bg-black/80 disabled:cursor-not-allowed disabled:opacity-50",
].join(" ");

export function ShopRestock({ secondsToRestock, rerollCost, goldTeeth, rerolling, onReroll }: ShopRestockProps) {
  const affordable = goldTeeth >= rerollCost;

  return (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <p className="m-0 font-cond text-sm font-bold tracking-[.06em] text-white/75 uppercase">{restockLabel(secondsToRestock)}</p>
      <button
        type="button"
        className={REROLL_BUTTON}
        disabled={rerolling || !affordable}
        title={affordable ? undefined : "Brak Złotych Zębów"}
        onClick={onReroll}
      >
        {rerolling ? "Losuję…" : "Nowy towar"}
        <span className="flex items-center gap-1 text-gold-light tabular-nums" aria-label={`koszt: ${rerollCost} Złoty Ząb`}>
          <GameIcon src={CURRENCY_ICON_SRC.goldTeeth} size={24} />
          {rerollCost}
        </span>
      </button>
    </div>
  );
}
