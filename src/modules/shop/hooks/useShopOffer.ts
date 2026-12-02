"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { AUTH_ROUTES } from "@/modules/auth/authRoutes";
import { CHARACTER_ROUTES } from "@/modules/character/characterRoutes";
import { fetchShopOffer, type ShopOfferResult } from "@/modules/shop/shopApi";
import type { ShopOffer } from "@/modules/shop/shopOffer";

export type ShopOfferState = { kind: "loading" } | { kind: "loaded"; offer: ShopOffer } | { kind: "unavailable" };

export type ShopOfferSession = {
  state: ShopOfferState;
  reload: () => void;
  replace: (update: (offer: ShopOffer) => ShopOffer) => void;
};

const LOADING: ShopOfferState = { kind: "loading" };

const REDIRECTS: Partial<Record<ShopOfferResult["kind"], string>> = {
  missing: CHARACTER_ROUTES.create,
  unauthenticated: AUTH_ROUTES.login,
};

export function useShopOffer(): ShopOfferSession {
  const router = useRouter();
  const [state, setState] = useState<ShopOfferState>(LOADING);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    fetchShopOffer().then((result) => {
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

  const replace = useCallback((update: (offer: ShopOffer) => ShopOffer) => {
    setState((previous) => (previous.kind === "loaded" ? { kind: "loaded", offer: update(previous.offer) } : previous));
  }, []);

  return { state, reload, replace };
}
