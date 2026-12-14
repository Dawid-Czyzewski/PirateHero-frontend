import { GameIcon, type GameIconSize } from "@/components/game/GameIcon";
import { currencyLabel } from "@/modules/character/characterSheet";
import { CURRENCY_ICON_SRC, LEVEL_ICON_SRC } from "@/modules/character/layerAssets";
import type { QuestReward } from "@/modules/quests/quest";

type QuestRewardsProps = { reward: QuestReward; size?: GameIconSize; className?: string };

export function QuestRewards({ reward, size = 28, className = "" }: QuestRewardsProps) {
  return (
    <dl className={`m-0 flex flex-wrap items-center gap-x-4 gap-y-1 font-cond font-bold ${className}`}>
      <div className="flex items-center gap-1">
        <dt className="flex items-center">
          <GameIcon src={CURRENCY_ICON_SRC.onions} size={size} />
          <span className="sr-only">{currencyLabel("onions")}</span>
        </dt>
        <dd className="m-0 text-lg text-gold-light tabular-nums">+{reward.onions}</dd>
      </div>
      <div className="flex items-center gap-1">
        <dt className="flex items-center">
          <GameIcon src={LEVEL_ICON_SRC} size={size} />
          <span className="sr-only">Doświadczenie</span>
        </dt>
        <dd className="m-0 text-lg text-white tabular-nums">
          +{reward.experience} <span className="text-sm text-gold">XP</span>
        </dd>
      </div>
    </dl>
  );
}
