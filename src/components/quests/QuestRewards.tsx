import { GameIcon } from "@/components/game/GameIcon";
import { QuestItemReward } from "@/components/quests/QuestItemReward";
import { currencyLabel } from "@/modules/character/characterSheet";
import type { EquippedItems } from "@/modules/character/item";
import { CURRENCY_ICON_SRC, LEVEL_ICON_SRC } from "@/modules/character/layerAssets";
import type { QuestProfile, QuestReward } from "@/modules/quests/quest";

type AmountKind = "experience" | "onions";

type QuestRewardsProps = { reward: QuestReward; equipment: EquippedItems; highlight: QuestProfile | "all"; className?: string };

const AMOUNT: Record<AmountKind, { label: string; icon: string; suffix: string; color: string }> = {
  experience: { label: "Doświadczenie", icon: LEVEL_ICON_SRC, suffix: " XP", color: "text-white" },
  onions: { label: currencyLabel("onions"), icon: CURRENCY_ICON_SRC.onions, suffix: "", color: "text-gold-light" },
};

function amountOrder(highlight: QuestRewardsProps["highlight"]): readonly AmountKind[] {
  return highlight === "onions" ? ["onions", "experience"] : ["experience", "onions"];
}

export function QuestRewards({ reward, equipment, highlight, className = "" }: QuestRewardsProps) {
  return (
    <div className={`flex flex-col gap-2 ${className}`}>
      {reward.item ? <QuestItemReward item={reward.item} worn={equipment[reward.item.slot]} /> : null}
      <dl className="m-0 flex flex-wrap items-center gap-x-5 gap-y-1 font-cond font-bold">
        {amountOrder(highlight).map((kind) => {
          const main = highlight === "all" || highlight === kind;
          const { label, icon, suffix, color } = AMOUNT[kind];
          return (
            <div key={kind} className="flex items-center gap-1.5">
              <dt className="flex items-center">
                <GameIcon src={icon} size={main ? 48 : 28} />
                <span className="sr-only">{label}</span>
              </dt>
              <dd className={`m-0 leading-none whitespace-nowrap tabular-nums ${color} ${main ? "text-3xl" : "text-lg"}`}>
                +{reward[kind]}
                {suffix}
              </dd>
            </div>
          );
        })}
      </dl>
    </div>
  );
}
