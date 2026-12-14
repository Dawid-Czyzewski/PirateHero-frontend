import { ActiveQuestPanel } from "@/components/quests/ActiveQuestPanel";
import { QuestOfferCard } from "@/components/quests/QuestOfferCard";
import { QuestRerollBar } from "@/components/quests/QuestRerollBar";
import { HINT } from "@/components/quests/questStyles";
import type { QuestPending } from "@/modules/quests/hooks/useQuestBoard";
import { QUEST_LABELS, type QuestBoard } from "@/modules/quests/quest";
import { rerollBlockedReason, startBlockedReason, type QuestPhase } from "@/modules/quests/questStatus";

type QuestBoardContentProps = {
  board: QuestBoard;
  phase: QuestPhase;
  secondsLeft: number;
  goldTeeth: number;
  pending: QuestPending | null;
  onStart: (offerId: string) => void;
  onClaim: () => void;
  onReroll: () => void;
};

export function QuestBoardContent({ board, phase, secondsLeft, goldTeeth, pending, onStart, onClaim, onReroll }: QuestBoardContentProps) {
  const blocked = startBlockedReason(phase);

  return (
    <div className="flex flex-col gap-3">
      {board.active ? (
        <ActiveQuestPanel active={board.active} secondsLeft={secondsLeft} ready={phase === "ready"} claiming={pending?.kind === "claim"} onClaim={onClaim} />
      ) : null}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <h2 className="m-0 font-cond text-lg font-bold tracking-[.12em] text-gold uppercase">Tablica zleceń</h2>
        <QuestRerollBar
          cost={board.rerollCost}
          blockedReason={rerollBlockedReason(board, goldTeeth)}
          rerolling={pending?.kind === "reroll"}
          onReroll={onReroll}
        />
      </div>
      {board.offers.length === 0 ? (
        <p className={`${HINT} fl-card px-4 py-6`}>{QUEST_LABELS.empty}</p>
      ) : (
        <ul className="m-0 grid list-none grid-cols-1 gap-3 p-0 desk:grid-cols-3">
          {board.offers.map((offer) => (
            <li key={offer.id} className="min-w-0">
              <QuestOfferCard
                offer={offer}
                sending={pending?.kind === "start" && pending.offerId === offer.id}
                blockedReason={blocked}
                onSend={(chosen) => onStart(chosen.id)}
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
