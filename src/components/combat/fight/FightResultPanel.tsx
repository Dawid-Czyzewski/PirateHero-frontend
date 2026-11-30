"use client";

import { useEffect, useRef } from "react";
import { GameIcon } from "@/components/game/GameIcon";
import { ImageTitle } from "@/components/game/ImageTitle";
import { currencyLabel } from "@/modules/character/characterSheet";
import { CURRENCY_ICON_SRC, DEFEAT_TITLE, VICTORY_TITLE } from "@/modules/character/layerAssets";
import { attackerWon, leveledUp, signed, type Fight } from "@/modules/combat/fight";

type FightResultPanelProps = {
  fight: Fight;
  onNewRivals: () => void;
  onBack: () => void;
};

const RESULT_TITLE_SIZE = "w-[min(100%,12rem)] desk:w-[min(100%,15rem)]";

const PRIMARY =
  "min-h-11 flex-1 -skew-x-12 bg-blood px-4 py-2 font-display text-xl tracking-wider text-white transition hover:brightness-110 active:translate-y-px";
const SECONDARY =
  "min-h-11 flex-1 border border-gold/50 bg-black/60 px-4 font-cond text-lg font-bold tracking-[.08em] text-gold uppercase hover:bg-black/80";

function useCatchLostFocus() {
  const target = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const active = document.activeElement;
    if (!active || active === document.body) target.current?.focus();
  }, []);

  return target;
}

export function FightResultPanel({ fight, onNewRivals, onBack }: FightResultPanelProps) {
  const won = attackerWon(fight);
  const primary = useCatchLostFocus();

  return (
    <section className="fl-card flex flex-col gap-3 px-4 py-4 text-center" aria-labelledby="fight-result">
      <h2 id="fight-result" className="m-0">
        <ImageTitle label={won ? "Wygrana" : "Przegrana"} art={won ? VICTORY_TITLE : DEFEAT_TITLE} className={RESULT_TITLE_SIZE} />
      </h2>
      <dl className="m-0 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 font-cond text-xl font-bold text-white">
        <div className="flex items-center gap-2">
          <dt className="flex items-center gap-1">
            <GameIcon src={CURRENCY_ICON_SRC.medals} size={32} />
            <span className="sr-only">{currencyLabel("medals")}</span>
          </dt>
          <dd className={`m-0 tabular-nums ${fight.reward.medals < 0 ? "text-[#ff8a95]" : ""}`}>{signed(fight.reward.medals)}</dd>
        </div>
        <div className="flex items-center gap-2">
          <dt className="text-gold">XP</dt>
          <dd className="m-0 tabular-nums">+{fight.reward.experience}</dd>
        </div>
        <div className="flex items-center gap-2">
          <dt className="flex items-center gap-1">
            <GameIcon src={CURRENCY_ICON_SRC.onions} size={32} />
            <span className="sr-only">Cebuliony</span>
          </dt>
          <dd className="m-0 tabular-nums">+{fight.reward.onions}</dd>
        </div>
      </dl>
      {leveledUp(fight) ? (
        <p className="m-0 font-cond text-2xl font-bold tracking-[.08em] text-gold-light uppercase">Awans! Poziom {fight.level.after}</p>
      ) : null}
      <div className="flex flex-col gap-3 sm:flex-row">
        <button ref={primary} type="button" className={PRIMARY} onClick={onNewRivals}>
          <span className="inline-block skew-x-12">Szukaj nowych rywali</span>
        </button>
        <button type="button" className={SECONDARY} onClick={onBack}>
          Wróć do listy
        </button>
      </div>
    </section>
  );
}
