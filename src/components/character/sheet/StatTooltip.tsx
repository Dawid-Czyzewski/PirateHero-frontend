import { GameIcon } from "@/components/game/GameIcon";
import type { StatBreakdown } from "@/modules/character/characterSheet";
import { EQUIPMENT_SLOT_SRC } from "@/modules/character/layerAssets";

type StatTooltipProps = {
  label: string;
  icon: string;
  breakdown: StatBreakdown;
};

export function StatTooltip({ label, icon, breakdown }: StatTooltipProps) {
  return (
    <div className="grid gap-1">
      <p className="m-0 text-base font-bold tracking-[.04em] text-gold-light uppercase">
        {label}: {breakdown.total} = {breakdown.base} baza + {breakdown.items} przedmioty
      </p>
      <p className="m-0 flex items-center gap-1.5 text-white/85">
        <GameIcon src={icon} size={24} />
        Baza z treningu: <span className="font-bold text-white">{breakdown.base}</span>
      </p>
      <p className="m-0 flex items-center gap-1.5 text-white/85">
        <GameIcon src={EQUIPMENT_SLOT_SRC} size={24} />
        Przedmioty: <span className={`font-bold ${breakdown.items > 0 ? "text-ok" : "text-white"}`}>+{breakdown.items}</span>
      </p>
    </div>
  );
}
