import { SheetCard } from "@/components/character/sheet/SheetCard";
import { ValueRow } from "@/components/character/sheet/ValueRow";
import { GameIcon } from "@/components/game/GameIcon";
import { STATS, statValueLabel, type CharacterStats } from "@/modules/character/characterSheet";
import { STAT_ICON_SRC } from "@/modules/character/layerAssets";

type StatsCardProps = {
  stats: CharacterStats;
  bonuses: CharacterStats;
};

export function StatsCard({ stats, bonuses }: StatsCardProps) {
  return (
    <SheetCard id="sheet-stats" title="Statystyki">
      <dl className="m-0">
        {STATS.map(({ key, label }) => (
          <ValueRow key={key} icon={<GameIcon src={STAT_ICON_SRC[key]} size={36} />} label={label} value={statValueLabel(stats[key], bonuses[key])} />
        ))}
      </dl>
    </SheetCard>
  );
}
