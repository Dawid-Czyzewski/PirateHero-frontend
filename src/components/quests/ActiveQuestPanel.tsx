import Image from "next/image";
import Link from "next/link";
import { GameIcon } from "@/components/game/GameIcon";
import { ProgressBar } from "@/components/game/ProgressBar";
import { QuestRewards } from "@/components/quests/QuestRewards";
import { HINT, PRIMARY_BUTTON, SECONDARY_BUTTON } from "@/components/quests/questStyles";
import { CHARACTER_ROUTES } from "@/modules/character/characterRoutes";
import type { EquippedItems } from "@/modules/character/item";
import { CURRENCY_ICON_SRC } from "@/modules/character/layerAssets";
import { clockLabel, QUEST_CATEGORY_LABEL, QUEST_ICON_SRC, QUEST_LABELS, type ActiveQuest } from "@/modules/quests/quest";
import { questProgress, speedUpCost } from "@/modules/quests/questStatus";

type ActiveQuestPanelProps = {
  active: ActiveQuest;
  equipment: EquippedItems;
  secondsLeft: number;
  ready: boolean;
  claiming: boolean;
  speedingUp: boolean;
  claimHint: string | null;
  speedUpHint: string | null;
  onClaim: () => void;
  onSpeedUp: () => void;
};

const HINT_ID = "active-quest-hint";

export function ActiveQuestPanel(props: ActiveQuestPanelProps) {
  const { active, equipment, secondsLeft, ready, claiming, speedingUp, claimHint, speedUpHint, onClaim, onSpeedUp } = props;
  const progress = ready ? 100 : questProgress(active, secondsLeft);
  const hint = ready ? claimHint : speedUpHint;

  return (
    <section className="fl-card flex flex-col gap-3 px-4 py-4 desk:flex-row desk:items-center desk:gap-5" aria-labelledby="active-quest-title">
      <Image
        src={QUEST_ICON_SRC[active.category]}
        alt=""
        width={128}
        height={128}
        sizes="128px"
        className="mx-auto size-24 shrink-0 object-contain drop-shadow-[0_3px_4px_rgb(0_0_0/0.7)] desk:mx-0 desk:size-32"
      />
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <p className="m-0 font-cond text-sm font-bold tracking-[.14em] text-[#ff6b78] uppercase">
          {ready ? "Misja zaliczona" : "Misja w toku"} · {QUEST_CATEGORY_LABEL[active.category]}
        </p>
        <h2 id="active-quest-title" className="m-0 font-cond text-2xl leading-tight font-bold [overflow-wrap:anywhere] text-white">
          {active.title}
        </h2>
        <ProgressBar
          label={QUEST_LABELS.progress}
          value={progress}
          max={100}
          fillClassName="bg-[linear-gradient(90deg,#6d0a14,#e1192d)]"
          className="h-6"
          caption={ready ? "Gotowe!" : `${progress}%`}
        />
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="m-0 font-cond text-base font-bold text-gold uppercase">
            {ready ? (
              "Czas minął"
            ) : (
              <>
                Zostało:{" "}
                <span role="timer" aria-live="off" className="font-display text-3xl tracking-wider text-white tabular-nums">
                  {clockLabel(secondsLeft)}
                </span>
              </>
            )}
          </p>
          <QuestRewards reward={active.reward} equipment={equipment} highlight={active.profile} />
        </div>
      </div>
      <div className="flex shrink-0 flex-col gap-2 desk:w-56">
        {ready ? (
          <button type="button" className={PRIMARY_BUTTON} disabled={claiming} aria-describedby={hint ? HINT_ID : undefined} onClick={onClaim}>
            <span className="inline-block skew-x-12">{claiming ? QUEST_LABELS.claiming : QUEST_LABELS.claim}</span>
          </button>
        ) : (
          <button
            type="button"
            className={`${SECONDARY_BUTTON} sm:w-full`}
            disabled={speedingUp || speedUpHint !== null}
            aria-describedby={hint ? HINT_ID : undefined}
            onClick={onSpeedUp}
          >
            {speedingUp ? QUEST_LABELS.speedingUp : QUEST_LABELS.speedUp}
            <span className="flex items-center gap-1 text-lg text-gold-light tabular-nums">
              <span className="sr-only">za Złote Zęby: </span>
              <GameIcon src={CURRENCY_ICON_SRC.goldTeeth} size={28} />
              {speedUpCost(secondsLeft)}
            </span>
          </button>
        )}
        {hint ? (
          <p id={HINT_ID} className={HINT}>
            {hint}
          </p>
        ) : null}
        {ready && claimHint ? (
          <Link href={CHARACTER_ROUTES.profile} className={`${SECONDARY_BUTTON} no-underline sm:w-full`}>
            {QUEST_LABELS.openBackpack}
          </Link>
        ) : null}
      </div>
    </section>
  );
}
