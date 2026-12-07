"use client";

import { useRouter } from "next/navigation";
import { useCallback, useRef, useState } from "react";
import { AUTH_ROUTES } from "@/modules/auth/authRoutes";
import type { ActionFailed, Unauthenticated } from "@/modules/character/characterAction";
import { useCharacterSheetSession } from "@/modules/character/hooks/CharacterSheetContext";

export type ActionNotice = { kind: "success" | "error"; text: string; id: number };

type Outcome<T> = T | Unauthenticated | ActionFailed;

export type CharacterActionSession = {
  pending: string | null;
  notice: ActionNotice | null;
  run: <T extends { kind: string }>(key: string, request: () => Promise<Outcome<T>>, onSuccess: (result: T) => string) => Promise<void>;
};

function isFailure<T>(outcome: Outcome<T>): outcome is ActionFailed {
  return (outcome as { kind: string }).kind === "failure";
}

function isUnauthenticated<T>(outcome: Outcome<T>): outcome is Unauthenticated {
  return (outcome as { kind: string }).kind === "unauthenticated";
}

export function useCharacterAction(): CharacterActionSession {
  const router = useRouter();
  const { refresh } = useCharacterSheetSession();
  const [pending, setPending] = useState<string | null>(null);
  const [notice, setNotice] = useState<ActionNotice | null>(null);
  const busy = useRef(false);

  const run = useCallback(
    async <T extends { kind: string }>(key: string, request: () => Promise<Outcome<T>>, onSuccess: (result: T) => string) => {
      if (busy.current) return;
      busy.current = true;
      setPending(key);
      const outcome = await request();
      busy.current = false;
      setPending(null);

      if (isUnauthenticated(outcome)) {
        router.replace(AUTH_ROUTES.login);
        return;
      }
      if (isFailure(outcome)) {
        const { message, reason } = outcome;
        setNotice((previous) => ({ kind: "error", text: message, id: (previous?.id ?? 0) + 1 }));
        if (reason === "refused") refresh();
        return;
      }
      const text = onSuccess(outcome as T);
      setNotice((previous) => ({ kind: "success", text, id: (previous?.id ?? 0) + 1 }));
    },
    [refresh, router],
  );

  return { pending, notice, run };
}
