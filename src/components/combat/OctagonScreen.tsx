"use client";

import { useCallback, useEffect } from "react";
import { LevelUpModal } from "@/components/character/levelUp/LevelUpModal";
import { PoolPanel } from "@/components/character/PoolPanel";
import { FightArena } from "@/components/combat/fight/FightArena";
import { FightPending } from "@/components/combat/fight/FightPending";
import { OpponentRoster } from "@/components/combat/OpponentRoster";
import { GameScreenShell } from "@/components/game/GameScreenShell";
import { ScreenAlert } from "@/components/game/ScreenAlert";
import { ScreenMain } from "@/components/game/ScreenMain";
import { ScreenTitle } from "@/components/game/ScreenTitle";
import { FIGHT_POINTS_LABEL, type CharacterSheet } from "@/modules/character/characterSheet";
import { useCharacterSheetSession } from "@/modules/character/hooks/CharacterSheetContext";
import { useLevelUpNotice } from "@/modules/character/hooks/useLevelUpNotice";
import { usePoolCountdown } from "@/modules/character/hooks/usePoolCountdown";
import { OCTAGON_HEADER } from "@/modules/character/layerAssets";
import { FIGHT_POINT_SECONDS_PER_POINT, waitHint, type RegenPool } from "@/modules/character/regenPool";
import { FIGHT_ICON_SRC } from "@/modules/combat/combatAssets";
import { FIGHT_POINT_COST, type Fight } from "@/modules/combat/fight";
import { useDuel, type DuelSession } from "@/modules/combat/hooks/useDuel";
import { useOpponents, type OpponentsSession, type OpponentsState } from "@/modules/combat/hooks/useOpponents";

type OctagonContentProps = {
  character: CharacterSheet;
  fightPoints: RegenPool;
  opponents: OpponentsSession;
  duel: DuelSession;
  onSettled: (fight: Fight) => void;
};

function nickOf(state: OpponentsState, opponentId: string): string | null {
  return state.kind === "loaded" ? (state.opponents.find(({ id }) => id === opponentId)?.nick ?? null) : null;
}

function fightBlockedHint(fightPoints: RegenPool): string | null {
  if (fightPoints.current >= FIGHT_POINT_COST) return null;
  return waitHint(fightPoints, FIGHT_POINT_COST, FIGHT_POINT_SECONDS_PER_POINT, "Następna walka za") ?? "Brak punktów walki";
}

function OctagonContent({ character, fightPoints, opponents, duel, onSettled }: OctagonContentProps) {
  const { state } = duel;

  if (state.kind === "done") {
    return (
      <FightArena
        fight={state.fight}
        playerLook={character.appearance}
        onSettled={onSettled}
        onNewRivals={() => {
          duel.reset();
          opponents.reload();
        }}
        onBack={duel.reset}
      />
    );
  }

  if (state.kind === "pending") return <FightPending opponent={nickOf(opponents.state, state.opponentId)} />;

  return (
    <>
      <PoolPanel label={FIGHT_POINTS_LABEL} iconSrc={FIGHT_ICON_SRC.hit} pool={fightPoints} fullText="Punkty walki pełne" />
      {state.kind === "failed" ? <ScreenAlert>{state.message}</ScreenAlert> : null}
      <OpponentRoster
        state={opponents.state}
        playerLevel={character.level}
        playerMedals={character.wallet.medals}
        blockedHint={fightBlockedHint(fightPoints)}
        onReload={opponents.reload}
        onFight={(opponent) => duel.start(opponent.id)}
      />
    </>
  );
}

export function OctagonScreen({ character }: { character: CharacterSheet }) {
  const { refresh } = useCharacterSheetSession();
  const fightPoints = usePoolCountdown(character.fightPoints, refresh);
  const opponents = useOpponents();
  const duel = useDuel();
  const levelUp = useLevelUpNotice(character);
  const { announce } = levelUp;
  const outOfFightPoints = duel.state.kind === "failed" && duel.state.reason === "no-fight-points";

  useEffect(() => {
    if (outOfFightPoints) refresh();
  }, [outOfFightPoints, refresh]);

  const settle = useCallback(
    (fight: Fight) => {
      announce(fight.level);
      refresh();
    },
    [announce, refresh],
  );

  return (
    <GameScreenShell>
      <ScreenMain>
        <ScreenTitle label="Oktagon" art={OCTAGON_HEADER} />
        <OctagonContent character={character} fightPoints={fightPoints} opponents={opponents} duel={duel} onSettled={settle} />
      </ScreenMain>
      {levelUp.notice ? <LevelUpModal notice={levelUp.notice} appearance={character.appearance} onClose={levelUp.dismiss} /> : null}
    </GameScreenShell>
  );
}
