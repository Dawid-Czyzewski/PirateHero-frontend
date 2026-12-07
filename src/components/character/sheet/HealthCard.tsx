"use client";

import { GameIcon } from "@/components/game/GameIcon";
import { ProgressBar } from "@/components/game/ProgressBar";
import { Tooltip } from "@/components/ui/Tooltip";
import { hitPointsBreakdown, HP_PER_ENDURANCE, HP_PER_LEVEL, type CharacterSheet } from "@/modules/character/characterSheet";
import { LEVEL_ICON_SRC, STAT_ICON_SRC } from "@/modules/character/layerAssets";

const HP_FILL = "bg-[linear-gradient(90deg,var(--color-blood-deep),var(--color-blood))]";

type HealthCardProps = { character: Pick<CharacterSheet, "maxHp" | "level" | "stats" | "bonuses"> };

function HitPointsTooltip({ character }: HealthCardProps) {
  const { endurance, fromEndurance, fromLevel } = hitPointsBreakdown(character);
  return (
    <div className="grid gap-1">
      <p className="m-0 text-base font-bold tracking-[.04em] text-gold-light uppercase">
        Maks. HP: {character.maxHp} = {fromEndurance} + {fromLevel}
      </p>
      <p className="m-0 flex items-center gap-1.5 text-white/85">
        <GameIcon src={STAT_ICON_SRC.endurance} size={24} />
        Kondycja {endurance} × {HP_PER_ENDURANCE} = <span className="font-bold text-white">{fromEndurance}</span>
      </p>
      <p className="m-0 flex items-center gap-1.5 text-white/85">
        <GameIcon src={LEVEL_ICON_SRC} size={24} />
        Poziom {character.level} × {HP_PER_LEVEL} = <span className="font-bold text-white">{fromLevel}</span>
      </p>
    </div>
  );
}

export function HealthCard({ character }: HealthCardProps) {
  const { maxHp } = character;

  return (
    <section className="fl-card flex min-w-0 items-center gap-3 px-3 py-2.5 desk:px-4 desk:py-3" aria-label="Zdrowie">
      <GameIcon src={STAT_ICON_SRC.hp} size={36} />
      <div className="grid min-w-0 flex-1 gap-1.5">
        <p className="m-0 flex items-center justify-between gap-2 font-cond font-bold tracking-[.06em] uppercase">
          <span className="text-sm text-gold">Zdrowie</span>
          <Tooltip content={<HitPointsTooltip character={character} />}>
            {(trigger) => (
              <span {...trigger} tabIndex={0} className="inline-flex min-h-11 cursor-help items-center rounded-sm px-1 text-lg text-[#f3eadb] tabular-nums underline decoration-gold/40 decoration-dotted underline-offset-4">
                {maxHp}&nbsp;<span className="text-sm tracking-[.1em] text-ash">HP</span>
              </span>
            )}
          </Tooltip>
        </p>
        <ProgressBar label={`Zdrowie: ${maxHp} z ${maxHp} HP`} value={maxHp} max={maxHp} fillClassName={HP_FILL} />
      </div>
    </section>
  );
}
