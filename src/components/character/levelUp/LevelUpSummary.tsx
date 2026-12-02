import { GameIcon } from "@/components/game/GameIcon";
import { LEVEL_ICON_SRC } from "@/modules/character/layerAssets";
import type { LevelUpNotice } from "@/modules/character/levelUp";

const ROW = "flex items-baseline justify-between gap-4 border-b border-white/10 py-1 last:border-b-0";

export function LevelUpSummary({ notice }: { notice: LevelUpNotice }) {
  return (
    <dl className="m-0 w-full font-cond text-lg font-bold text-white">
      <div className={ROW}>
        <dt className="flex items-center gap-2 text-dust uppercase">
          <GameIcon src={LEVEL_ICON_SRC} size={24} />
          Poziom
        </dt>
        <dd className="m-0 tabular-nums">
          {`${notice.from} → `}
          <span className="text-gold-light">{notice.to}</span>
        </dd>
      </div>
      <div className={ROW}>
        <dt className="text-dust uppercase">Maks. HP</dt>
        <dd className="m-0 tabular-nums">{notice.maxHp}</dd>
      </div>
      <div className={ROW}>
        <dt className="text-dust uppercase">Następny próg</dt>
        <dd className="m-0 tabular-nums">{notice.nextThreshold} XP</dd>
      </div>
    </dl>
  );
}
