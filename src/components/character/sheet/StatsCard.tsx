import { SheetCard } from "@/components/character/sheet/SheetCard";
import { StatTooltip } from "@/components/character/sheet/StatTooltip";
import { ValueRow } from "@/components/character/sheet/ValueRow";
import { GameIcon } from "@/components/game/GameIcon";
import { STATS, statBreakdown, type CharacterSheet } from "@/modules/character/characterSheet";
import { STAT_ICON_SRC } from "@/modules/character/layerAssets";

export function StatsCard({ character }: { character: Pick<CharacterSheet, "stats" | "bonuses"> }) {
  return (
    <SheetCard id="sheet-stats" title="Statystyki">
      <dl className="m-0">
        {STATS.map(({ key, label }) => {
          const breakdown = statBreakdown(character, key);
          return (
            <ValueRow
              key={key}
              icon={<GameIcon src={STAT_ICON_SRC[key]} size={36} />}
              label={label}
              value={String(breakdown.total)}
              tooltip={<StatTooltip label={label} icon={STAT_ICON_SRC[key]} breakdown={breakdown} />}
            />
          );
        })}
      </dl>
    </SheetCard>
  );
}
