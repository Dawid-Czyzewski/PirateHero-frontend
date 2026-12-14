import Image from "next/image";
import { ProgressBar } from "@/components/game/ProgressBar";
import { QuestRewards } from "@/components/quests/QuestRewards";
import { PRIMARY_BUTTON } from "@/components/quests/questStyles";
import { clockLabel, QUEST_CATEGORY_LABEL, QUEST_ICON_SRC, QUEST_LABELS, type ActiveQuest } from "@/modules/quests/quest";
import { questProgress } from "@/modules/quests/questStatus";

type ActiveQuestPanelProps = { active: ActiveQuest; secondsLeft: number; ready: boolean; claiming: boolean; onClaim: () => void };

export function ActiveQuestPanel({ active, secondsLeft, ready, claiming, onClaim }: ActiveQuestPanelProps) {
  const progress = ready ? 100 : questProgress(active, secondsLeft);

  return (
    <section className="fl-card flex flex-col gap-3 px-4 py-4 desk:flex-row desk:items-center desk:gap-5" aria-labelledby="active-quest-title">
      <Image
        src={QUEST_ICON_SRC[active.category]}
        alt=""
        width={128}
        height={128}
        sizes="128px"
        className="mx-auto size-24 shrink-0 object-contain drop-shadow-[0_3px_4px_rgb(0_0_0/0.7)] desk:mx-0 desk:size-28"
      />
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <p className="m-0 font-cond text-xs font-bold tracking-[.14em] text-blood uppercase">
          {ready ? "Zlecenie wykonane" : "Zlecenie w toku"} · {QUEST_CATEGORY_LABEL[active.category]}
        </p>
        <h2 id="active-quest-title" className="m-0 font-cond text-xl leading-tight font-bold [overflow-wrap:anywhere] text-white">
          {active.title}
        </h2>
        <ProgressBar
          label={QUEST_LABELS.progress}
          value={progress}
          max={100}
          fillClassName="bg-[linear-gradient(90deg,#6d0a14,#e1192d)]"
          className="h-5"
          caption={ready ? "Gotowe!" : `${progress}%`}
        />
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="m-0 font-cond text-base font-bold text-gold uppercase">
            {ready ? (
              "Czas minął"
            ) : (
              <>
                Zostało:{" "}
                <span role="timer" aria-live="off" className="font-display text-2xl tracking-wider text-white tabular-nums">
                  {clockLabel(secondsLeft)}
                </span>
              </>
            )}
          </p>
          <QuestRewards reward={active.reward} size={24} />
        </div>
      </div>
      {ready ? (
        <button type="button" className={`${PRIMARY_BUTTON} desk:w-48`} disabled={claiming} onClick={onClaim}>
          <span className="inline-block skew-x-12">{claiming ? QUEST_LABELS.claiming : QUEST_LABELS.claim}</span>
        </button>
      ) : null}
    </section>
  );
}
