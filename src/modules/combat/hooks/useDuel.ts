"use client";

import { useRouter } from "next/navigation";
import { useCallback, useState } from "react";
import { AUTH_ROUTES } from "@/modules/auth/authRoutes";
import { startDuel, type DuelFailure } from "@/modules/combat/duel";
import type { Fight } from "@/modules/combat/fight";

export type DuelState =
  | { kind: "idle" }
  | { kind: "pending"; opponentId: string }
  | { kind: "done"; fight: Fight }
  | { kind: "failed"; reason: DuelFailure; message: string };

export type DuelSession = {
  state: DuelState;
  start: (opponentId: string) => void;
  reset: () => void;
};

const IDLE: DuelState = { kind: "idle" };

export function useDuel(): DuelSession {
  const router = useRouter();
  const [state, setState] = useState<DuelState>(IDLE);

  const start = useCallback(
    async (opponentId: string) => {
      setState({ kind: "pending", opponentId });
      const result = await startDuel(opponentId);

      if (result.kind === "unauthenticated") {
        router.replace(AUTH_ROUTES.login);
        return;
      }
      setState(result.kind === "fought" ? { kind: "done", fight: result.fight } : { kind: "failed", reason: result.reason, message: result.message });
    },
    [router],
  );

  const reset = useCallback(() => setState(IDLE), []);

  return { state, start, reset };
}
