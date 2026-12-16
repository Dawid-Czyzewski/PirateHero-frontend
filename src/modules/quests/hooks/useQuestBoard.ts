"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  claimQuest,
  fetchQuestBoard,
  speedUpQuest,
  startQuest,
  type QuestBoardUpdate,
  type QuestClaimResult,
  type QuestErrorCode,
  type QuestFailure,
} from "@/modules/quests/questApi";
import type { QuestBoard, QuestClaim } from "@/modules/quests/quest";
import { snapshotOf, type QuestSnapshot } from "@/modules/quests/questStatus";

export type QuestBoardState =
  { kind: "loading" } | { kind: "loaded"; snapshot: QuestSnapshot } | { kind: "missing" } | { kind: "unauthenticated" } | { kind: "unavailable" };

export type QuestPending = { kind: "start"; offerId: string } | { kind: "claim" } | { kind: "speedUp" };

export type QuestNotice = { id: number; text: string };

export type QuestBoardHooks = { onUnauthenticated: () => void; onCharacterChanged: () => void };

export type QuestBoardSession = {
  state: QuestBoardState;
  pending: QuestPending | null;
  notice: QuestNotice | null;
  claimed: QuestClaim | null;
  reload: () => void;
  start: (offerId: string) => Promise<void>;
  claim: () => Promise<void>;
  speedUp: () => Promise<void>;
  dismissClaim: () => void;
};

type Settled = QuestBoardUpdate | QuestClaimResult;

const LOADING: QuestBoardState = { kind: "loading" };

const RELOAD_AFTER: ReadonlySet<QuestErrorCode> = new Set([
  "quest_active",
  "quest_in_progress",
  "quest_not_active",
  "quest_already_finished",
  "quest_offer_not_found",
  "not_enough_quest_energy",
]);

const REFRESH_CHARACTER_AFTER: ReadonlySet<QuestErrorCode> = new Set(["not_enough_gold_teeth", "backpack_full"]);

export function useQuestBoard({ onUnauthenticated, onCharacterChanged }: QuestBoardHooks): QuestBoardSession {
  const [state, setState] = useState<QuestBoardState>(LOADING);
  const [attempt, setAttempt] = useState(0);
  const [pending, setPending] = useState<QuestPending | null>(null);
  const [notice, setNotice] = useState<QuestNotice | null>(null);
  const [claimed, setClaimed] = useState<QuestClaim | null>(null);
  const busy = useRef(false);
  const revision = useRef(0);

  useEffect(() => {
    let current = true;
    const requested = revision.current;
    fetchQuestBoard().then((result) => {
      if (!current || requested !== revision.current) return;
      setState((previous) => {
        if (result.kind === "loaded") return { kind: "loaded", snapshot: snapshotOf(result.board, Date.now()) };
        return result.kind === "unavailable" && previous.kind === "loaded" ? previous : result;
      });
    });
    return () => {
      current = false;
    };
  }, [attempt]);

  const reload = useCallback(() => setAttempt((value) => value + 1), []);

  const show = useCallback((board: QuestBoard) => {
    revision.current += 1;
    setState({ kind: "loaded", snapshot: snapshotOf(board, Date.now()) });
  }, []);

  const fail = useCallback(
    (failure: QuestFailure) => {
      setNotice((previous) => ({ id: (previous?.id ?? 0) + 1, text: failure.message }));
      if (RELOAD_AFTER.has(failure.code)) reload();
      if (REFRESH_CHARACTER_AFTER.has(failure.code)) onCharacterChanged();
    },
    [onCharacterChanged, reload],
  );

  const perform = useCallback(
    async (action: QuestPending, task: () => Promise<Settled>) => {
      if (busy.current) return;
      busy.current = true;
      setPending(action);
      setNotice(null);
      const result = await task();
      busy.current = false;
      setPending(null);
      if (result.kind === "unauthenticated") onUnauthenticated();
      if (result.kind === "failure") fail(result);
    },
    [fail, onUnauthenticated],
  );

  const start = useCallback(
    (offerId: string) =>
      perform({ kind: "start", offerId }, async () => {
        const result = await startQuest(offerId);
        if (result.kind === "updated") show(result.board);
        return result;
      }),
    [perform, show],
  );

  const speedUp = useCallback(
    () =>
      perform({ kind: "speedUp" }, async () => {
        const result = await speedUpQuest();
        if (result.kind === "updated") {
          show(result.board);
          onCharacterChanged();
        }
        return result;
      }),
    [onCharacterChanged, perform, show],
  );

  const claim = useCallback(
    () =>
      perform({ kind: "claim" }, async () => {
        const result = await claimQuest();
        if (result.kind === "claimed") {
          show(result.claim.board);
          setClaimed(result.claim);
          onCharacterChanged();
        }
        return result;
      }),
    [onCharacterChanged, perform, show],
  );

  const dismissClaim = useCallback(() => setClaimed(null), []);

  return { state, pending, notice, claimed, reload, start, claim, speedUp, dismissClaim };
}
