"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { AUTH_ROUTES } from "@/modules/auth/authRoutes";
import { CHARACTER_ROUTES } from "@/modules/character/characterRoutes";
import type { Opponent } from "@/modules/combat/opponent";
import { fetchOpponents, type OpponentsResult } from "@/modules/combat/opponents";

export type OpponentsState = { kind: "loading" } | { kind: "loaded"; opponents: Opponent[] } | { kind: "unavailable" };

export type OpponentsSession = {
  state: OpponentsState;
  reload: () => void;
};

const LOADING: OpponentsState = { kind: "loading" };

const REDIRECTS: Partial<Record<OpponentsResult["kind"], string>> = {
  missing: CHARACTER_ROUTES.create,
  unauthenticated: AUTH_ROUTES.login,
};

export function useOpponents(): OpponentsSession {
  const router = useRouter();
  const [state, setState] = useState<OpponentsState>(LOADING);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    fetchOpponents().then((result) => {
      if (!active) return;
      const redirect = REDIRECTS[result.kind];
      if (redirect) {
        router.replace(redirect);
        return;
      }
      setState(result.kind === "loaded" ? result : { kind: "unavailable" });
    });
    return () => {
      active = false;
    };
  }, [attempt, router]);

  const reload = useCallback(() => {
    setState(LOADING);
    setAttempt((value) => value + 1);
  }, []);

  return { state, reload };
}
