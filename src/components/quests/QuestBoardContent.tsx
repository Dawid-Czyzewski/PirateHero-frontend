import { PoolPanel } from "@/components/character/PoolPanel";
import { ActiveQuestPanel } from "@/components/quests/ActiveQuestPanel";
import { QuestOfferCard } from "@/components/quests/QuestOfferCard";
import { HINT } from "@/components/quests/questStyles";
import type { CharacterSheet } from "@/modules/character/characterSheet";
import type { RegenPool } from "@/modules/character/regenPool";
import type { QuestPending } from "@/modules/quests/hooks/useQuestBoard";
import { QUEST_ENERGY_ICON_SRC, QUEST_LABELS, type QuestBoard } from "@/modules/quests/quest";
import { claimBlockedReason, speedUpBlockedReason, speedUpCost, startBlockedReason, type QuestPhase } from "@/modules/quests/questStatus";

type QuestBoardContentProps = {
  board: QuestBoard;
  phase: QuestPhase;
  secondsLeft: number;
  energy: RegenPool;
  character: Pick<CharacterSheet, "wallet" | "equipment" | "backpack">;
  pending: QuestPending | null;
  onStart: (offerId: string) => void;
  onClaim: () => void;
  onSpeedUp: () => void;
};

export function QuestBoardContent({ board, phase, secondsLeft, energy, character, pending, onStart, onClaim, onSpeedUp }: QuestBoardContentProps) {
  const { active, offers } = board;

  return (
    <div className="flex flex-col gap-3 desk:gap-4">
      <PoolPanel label={QUEST_LABELS.energy} iconSrc={QUEST_ENERGY_ICON_SRC} pool={energy} fullText={QUEST_LABELS.energyFull} />
      {active ? (
        <ActiveQuestPanel
          active={active}
          equipment={character.equipment}
          secondsLeft={secondsLeft}
          ready={phase === "ready"}
          claiming={pending?.kind === "claim"}
          speedingUp={pending?.kind === "speedUp"}
          claimHint={claimBlockedReason(active, character.backpack)}
          speedUpHint={speedUpBlockedReason(speedUpCost(secondsLeft), character.wallet.goldTeeth)}
          onClaim={onClaim}
          onSpeedUp={onSpeedUp}
        />
      ) : null}
      <h2 className="sr-only">{QUEST_LABELS.board}</h2>
      {offers.length === 0 ? (
        <p className={`${HINT} fl-card px-4 py-6`}>{QUEST_LABELS.empty}</p>
      ) : (
        <ul className="m-0 grid list-none grid-cols-1 gap-3 p-0 desk:grid-cols-3 desk:gap-4">
          {offers.map((offer) => (
            <li key={offer.id} className="min-w-0">
              <QuestOfferCard
                offer={offer}
                equipment={character.equipment}
                starting={pending?.kind === "start" && pending.offerId === offer.id}
                blockedReason={startBlockedReason(offer, active, phase, energy)}
                onStart={onStart}
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
