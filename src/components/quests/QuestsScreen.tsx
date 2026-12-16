"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { LevelUpModal } from "@/components/character/levelUp/LevelUpModal";
import { GameScreenShell } from "@/components/game/GameScreenShell";
import { ScreenAlert } from "@/components/game/ScreenAlert";
import { ScreenMain } from "@/components/game/ScreenMain";
import { QuestBoardContent } from "@/components/quests/QuestBoardContent";
import { QuestBoardSkeleton } from "@/components/quests/QuestBoardSkeleton";
import { QuestRewardModal } from "@/components/quests/QuestRewardModal";
import { QuestsTitle } from "@/components/quests/QuestsTitle";
import { SpeedUpConfirmModal } from "@/components/quests/SpeedUpConfirmModal";
import { AUTH_ROUTES } from "@/modules/auth/authRoutes";
import { CHARACTER_ROUTES } from "@/modules/character/characterRoutes";
import type { CharacterSheet } from "@/modules/character/characterSheet";
import { useLevelUpNotice } from "@/modules/character/hooks/useLevelUpNotice";
import { useQuestBoardSession } from "@/modules/quests/hooks/QuestBoardContext";
import { useQuestCountdown } from "@/modules/quests/hooks/useQuestCountdown";
import { useQuestEnergy } from "@/modules/quests/hooks/useQuestEnergy";
import { QUEST_MESSAGES } from "@/modules/quests/questApi";
import { questPhase, speedUpCost } from "@/modules/quests/questStatus";

const RETRY_BUTTON = "mt-2 min-h-12 bg-blood px-4 font-display text-lg tracking-wider text-white hover:brightness-110";

const REDIRECTS: Partial<Record<string, string>> = { missing: CHARACTER_ROUTES.create, unauthenticated: AUTH_ROUTES.login };

export function QuestsScreen({ character }: { character: CharacterSheet }) {
  const router = useRouter();
  const session = useQuestBoardSession();
  const { state, pending, notice, claimed, reload, start, claim, speedUp, dismissClaim } = session;
  const snapshot = state.kind === "loaded" ? state.snapshot : null;
  const secondsLeft = useQuestCountdown(snapshot?.timer ?? null);
  const energy = useQuestEnergy(snapshot, reload);
  const phase = snapshot ? questPhase(snapshot.board, secondsLeft) : null;
  const levelUp = useLevelUpNotice(character);
  const { announce } = levelUp;
  const [confirmingId, setConfirmingId] = useState<string | null>(null);
  const activeId = snapshot?.board.active?.id ?? null;
  const redirect = REDIRECTS[state.kind];

  useEffect(() => {
    if (redirect) router.replace(redirect);
  }, [redirect, router]);

  const closeReward = useCallback(() => {
    if (claimed) announce(claimed.level);
    dismissClaim();
  }, [announce, claimed, dismissClaim]);

  const confirmSpeedUp = useCallback(() => {
    setConfirmingId(null);
    void speedUp();
  }, [speedUp]);

  return (
    <GameScreenShell>
      <ScreenMain>
        <QuestsTitle />
        {notice ? <ScreenAlert key={notice.id}>{notice.text}</ScreenAlert> : null}
        {state.kind === "unavailable" ? (
          <ScreenAlert>
            <p className="m-0">{QUEST_MESSAGES.network}</p>
            <button type="button" className={RETRY_BUTTON} onClick={reload}>
              Spróbuj ponownie
            </button>
          </ScreenAlert>
        ) : null}
        {snapshot && phase && energy ? (
          <QuestBoardContent
            board={snapshot.board}
            phase={phase}
            secondsLeft={secondsLeft ?? 0}
            energy={energy}
            character={character}
            pending={pending}
            onStart={(offerId) => void start(offerId)}
            onClaim={() => void claim()}
            onSpeedUp={() => setConfirmingId(activeId)}
          />
        ) : state.kind === "unavailable" ? null : (
          <QuestBoardSkeleton />
        )}
      </ScreenMain>
      {phase === "active" && confirmingId === activeId ? (
        <SpeedUpConfirmModal
          cost={speedUpCost(secondsLeft ?? 0)}
          goldTeeth={character.wallet.goldTeeth}
          onConfirm={confirmSpeedUp}
          onCancel={() => setConfirmingId(null)}
        />
      ) : null}
      {claimed ? <QuestRewardModal reward={claimed.reward} equipment={character.equipment} onClose={closeReward} /> : null}
      {!claimed && levelUp.notice ? <LevelUpModal notice={levelUp.notice} appearance={character.appearance} onClose={levelUp.dismiss} /> : null}
    </GameScreenShell>
  );
}
