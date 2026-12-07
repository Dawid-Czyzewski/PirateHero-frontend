"use client";

import { StatChange } from "@/components/character/sheet/StatChange";
import { StatTooltip } from "@/components/character/sheet/StatTooltip";
import { GameIcon } from "@/components/game/GameIcon";
import { Tooltip } from "@/components/ui/Tooltip";
import { STATS, statBreakdown, type CharacterSheet } from "@/modules/character/characterSheet";
import type { StatPreview } from "@/modules/character/item";
import { STAT_ICON_SRC } from "@/modules/character/layerAssets";

type ShopStatsProps = { character: Pick<CharacterSheet, "stats" | "bonuses">; preview: StatPreview | null };

export function ShopStats({ character, preview }: ShopStatsProps) {
  return (
    <dl className="fl-card m-0 grid grid-cols-4 gap-1 px-2 py-2" aria-label="Twoje statystyki">
      {STATS.map(({ key, label }) => {
        const breakdown = statBreakdown(character, key);
        return (
          <div key={key} className="grid min-w-0 justify-items-center text-center">
            <dt className="flex items-center gap-1 font-cond text-xs font-bold tracking-[.06em] text-white/70 uppercase">
              <GameIcon src={STAT_ICON_SRC[key]} size={24} />
              <span className="sr-only sm:not-sr-only">{label}</span>
            </dt>
            <Tooltip content={<StatTooltip label={label} icon={STAT_ICON_SRC[key]} breakdown={breakdown} />}>
              {(trigger) => (
                <dd className="m-0 flex min-h-11 items-center gap-1 font-cond text-xl font-bold text-gold-light">
                  <span
                    {...trigger}
                    tabIndex={0}
                    aria-label={`${label}: ${breakdown.total}`}
                    className="cursor-help rounded-sm px-1 tabular-nums underline decoration-gold/40 decoration-dotted underline-offset-4"
                  >
                    {breakdown.total}
                  </span>
                  {preview?.stat === key ? <StatChange change={preview.change} /> : null}
                </dd>
              )}
            </Tooltip>
          </div>
        );
      })}
    </dl>
  );
}
