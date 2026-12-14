import Image from "next/image";
import { QuestRewards } from "@/components/quests/QuestRewards";
import { HINT, PRIMARY_BUTTON } from "@/components/quests/questStyles";
import { durationLabel, QUEST_CATEGORY_LABEL, QUEST_ICON_SRC, QUEST_LABELS, sendLabel, type QuestOffer } from "@/modules/quests/quest";

type QuestOfferCardProps = { offer: QuestOffer; sending: boolean; blockedReason: string | null; onSend: (offer: QuestOffer) => void };

export function QuestOfferCard({ offer, sending, blockedReason, onSend }: QuestOfferCardProps) {
  const headingId = `quest-${offer.id}`;
  const hintId = `quest-hint-${offer.id}`;

  return (
    <article className="fl-card flex h-full min-w-0 flex-col gap-3 px-3 py-3" aria-labelledby={headingId}>
      <div className="flex items-start gap-3">
        <Image
          src={QUEST_ICON_SRC[offer.category]}
          alt=""
          width={96}
          height={96}
          sizes="96px"
          className="size-20 shrink-0 object-contain drop-shadow-[0_3px_4px_rgb(0_0_0/0.7)] desk:size-24"
        />
        <div className="flex min-w-0 flex-col gap-1">
          <p className="m-0 font-cond text-xs font-bold tracking-[.14em] text-blood uppercase">{QUEST_CATEGORY_LABEL[offer.category]}</p>
          <h3 id={headingId} className="m-0 font-cond text-lg leading-tight font-bold [overflow-wrap:anywhere] text-white">
            {offer.title}
          </h3>
          <p className="m-0 font-cond text-sm font-bold tracking-[.08em] text-gold uppercase">
            <span className="sr-only">Czas trwania: </span>
            {durationLabel(offer.durationSeconds)}
          </p>
        </div>
      </div>
      <QuestRewards reward={offer.reward} />
      <button
        type="button"
        className={`${PRIMARY_BUTTON} mt-auto`}
        aria-label={sendLabel(offer.title)}
        aria-describedby={blockedReason ? hintId : undefined}
        disabled={sending || blockedReason !== null}
        onClick={() => onSend(offer)}
      >
        <span className="inline-block skew-x-12">{sending ? QUEST_LABELS.sending : QUEST_LABELS.send}</span>
      </button>
      {blockedReason ? (
        <p id={hintId} className={HINT}>
          {blockedReason}
        </p>
      ) : null}
    </article>
  );
}
