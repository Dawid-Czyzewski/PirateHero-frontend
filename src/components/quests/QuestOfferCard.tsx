import Image from "next/image";
import { GameIcon } from "@/components/game/GameIcon";
import { QuestRewards } from "@/components/quests/QuestRewards";
import { HINT, PRIMARY_BUTTON } from "@/components/quests/questStyles";
import type { EquippedItems } from "@/modules/character/item";
import {
  durationLabel,
  QUEST_CATEGORY_LABEL,
  QUEST_ENERGY_ICON_SRC,
  QUEST_ICON_SRC,
  QUEST_LABELS,
  startLabel,
  type QuestOffer,
} from "@/modules/quests/quest";

type QuestOfferCardProps = { offer: QuestOffer; equipment: EquippedItems; starting: boolean; blockedReason: string | null; onStart: (offerId: string) => void };

const COST = "flex min-h-10 items-center justify-center gap-1.5 border border-white/15 bg-black/45 px-2 font-cond text-base font-bold text-white tabular-nums";

export function QuestOfferCard({ offer, equipment, starting, blockedReason, onStart }: QuestOfferCardProps) {
  const headingId = `quest-${offer.id}`;
  const hintId = `quest-hint-${offer.id}`;

  return (
    <article className="fl-card flex h-full min-w-0 flex-col gap-3 px-3 pt-2 pb-3 desk:px-4" aria-labelledby={headingId}>
      <div className="grid place-items-center bg-[radial-gradient(closest-side,rgb(225_25_45/0.28),transparent)]">
        <Image
          src={QUEST_ICON_SRC[offer.category]}
          alt=""
          width={176}
          height={176}
          sizes="176px"
          className="size-32 object-contain drop-shadow-[0_5px_6px_rgb(0_0_0/0.75)] desk:size-44"
        />
      </div>
      <div className="flex flex-col gap-1 text-center">
        <p className="m-0 font-cond text-sm font-bold tracking-[.14em] text-[#ff6b78] uppercase">{QUEST_CATEGORY_LABEL[offer.category]}</p>
        <h3 id={headingId} className="m-0 font-cond text-2xl leading-tight font-bold text-balance [overflow-wrap:anywhere] text-white">
          {offer.title}
        </h3>
        <p className="m-0 font-cond text-base leading-snug text-pretty text-white/80">{offer.description}</p>
      </div>
      <div className="mt-auto flex flex-col gap-3">
        <dl className="m-0 grid grid-cols-2 gap-2">
          <div className={COST}>
            <dt className="text-sm text-gold uppercase">Czas</dt>
            <dd className="m-0">{durationLabel(offer.durationSeconds)}</dd>
          </div>
          <div className={COST}>
            <dt className="flex items-center">
              <GameIcon src={QUEST_ENERGY_ICON_SRC} size={24} />
              <span className="ml-1.5 text-sm text-gold uppercase">Energia</span>
            </dt>
            <dd className="m-0">{offer.energyCost}</dd>
          </div>
        </dl>
        <section className="flex flex-col gap-2 border border-gold/35 bg-black/55 px-3 py-2 desk:min-h-[10.25rem]" aria-label={QUEST_LABELS.reward}>
          <p className="m-0 font-cond text-sm font-bold tracking-[.14em] text-gold uppercase" aria-hidden="true">
            {QUEST_LABELS.reward}
          </p>
          <QuestRewards reward={offer.reward} equipment={equipment} highlight={offer.profile} className="my-auto" />
        </section>
        <button
          type="button"
          className={PRIMARY_BUTTON}
          aria-label={startLabel(offer.title)}
          aria-describedby={blockedReason ? hintId : undefined}
          disabled={starting || blockedReason !== null}
          onClick={() => onStart(offer.id)}
        >
          <span className="inline-block skew-x-12">{starting ? QUEST_LABELS.starting : QUEST_LABELS.start}</span>
        </button>
        {blockedReason ? (
          <p id={hintId} className={HINT}>
            {blockedReason}
          </p>
        ) : null}
      </div>
    </article>
  );
}
