import { GameIcon } from "@/components/game/GameIcon";
import { HINT, SECONDARY_BUTTON } from "@/components/quests/questStyles";
import { CURRENCY_ICON_SRC } from "@/modules/character/layerAssets";
import { QUEST_LABELS } from "@/modules/quests/quest";

type QuestRerollBarProps = { cost: number; blockedReason: string | null; rerolling: boolean; onReroll: () => void };

export function QuestRerollBar({ cost, blockedReason, rerolling, onReroll }: QuestRerollBarProps) {
  return (
    <div className="flex flex-col items-stretch gap-1 sm:items-end">
      <button
        type="button"
        className={SECONDARY_BUTTON}
        disabled={rerolling || blockedReason !== null}
        aria-describedby={blockedReason ? "quest-reroll-hint" : undefined}
        onClick={onReroll}
      >
        <span>{rerolling ? QUEST_LABELS.rerolling : QUEST_LABELS.reroll}</span>
        <span className="flex items-center gap-1 text-base text-gold-light tabular-nums normal-case" aria-label={`koszt: ${cost} Złoty Ząb`}>
          <GameIcon src={CURRENCY_ICON_SRC.goldTeeth} size={24} />
          {cost}
        </span>
      </button>
      {blockedReason ? (
        <p id="quest-reroll-hint" className={`${HINT} sm:text-right`}>
          {blockedReason}
        </p>
      ) : null}
    </div>
  );
}
