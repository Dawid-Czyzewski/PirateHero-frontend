"use client";

import { GameIcon } from "@/components/game/GameIcon";
import { useCountdown } from "@/lib/ui/useCountdown";
import { CURRENCY_ICON_SRC } from "@/modules/character/layerAssets";
import { freeRerollLabel, type ShopOffer } from "@/modules/shop/shopOffer";

type ShopRestockProps = { offer: ShopOffer; goldTeeth: number; rerolling: boolean; onReroll: () => void };

const REROLL_BUTTON = [
  "flex min-h-11 w-full items-center justify-between gap-3 border border-gold/50 bg-black/60 px-3 font-cond text-base font-bold tracking-[.06em] text-gold uppercase sm:w-auto",
  "enabled:hover:bg-black/80 disabled:cursor-not-allowed disabled:opacity-50",
].join(" ");

const IGNORE_ELAPSED = () => undefined;

export function ShopRestock({ offer, goldTeeth, rerolling, onReroll }: ShopRestockProps) {
  const left = useCountdown(offer, offer.freeRerollInSeconds, IGNORE_ELAPSED) ?? 0;
  const free = left === 0;
  const affordable = free || goldTeeth >= offer.rerollCost;

  return (
    <div className="flex justify-end">
      <button
        type="button"
        className={REROLL_BUTTON}
        disabled={rerolling || !affordable}
        title={affordable ? undefined : "Brak Złotych Zębów"}
        onClick={onReroll}
      >
        <span>{rerolling ? "Losuję…" : "Nowy towar"}</span>
        <span className="flex items-center gap-2 text-sm normal-case">
          <span className="text-white/80 tabular-nums" role="timer">
            {freeRerollLabel(left)}
          </span>
          {free ? null : (
            <span className="flex items-center gap-1 text-base text-gold-light tabular-nums" aria-label={`koszt: ${offer.rerollCost} Złoty Ząb`}>
              <GameIcon src={CURRENCY_ICON_SRC.goldTeeth} size={24} />
              {offer.rerollCost}
            </span>
          )}
        </span>
      </button>
    </div>
  );
}
