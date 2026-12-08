"use client";

import { useRouter } from "next/navigation";
import { useCallback, useState } from "react";
import { AUTH_ROUTES } from "@/modules/auth/authRoutes";
import type { ActionFailed, Unauthenticated } from "@/modules/character/characterAction";
import type { CharacterSheet } from "@/modules/character/characterSheet";
import { useCharacterSheetSession } from "@/modules/character/hooks/CharacterSheetContext";
import type { ActionNotice } from "@/modules/character/hooks/useCharacterAction";
import type { CharacterChange } from "@/modules/character/inventoryChanges";

type Confirmed = { kind: string; character: CharacterSheet };

type Outcome<T extends Confirmed> = T | Unauthenticated | ActionFailed;

export type InventoryAction<T extends Confirmed> = {
  change: CharacterChange;
  request: () => Promise<Outcome<T>>;
  describe: (result: T) => string;
  onFailure?: () => void;
};

export type InventoryActionSession = { notice: ActionNotice | null; perform: <T extends Confirmed>(action: InventoryAction<T>) => Promise<void> };

function isConfirmed<T extends Confirmed>(outcome: Outcome<T>): outcome is T {
  return outcome.kind !== "failure" && outcome.kind !== "unauthenticated";
}

export function useInventoryAction(): InventoryActionSession {
  const router = useRouter();
  const { state, refresh, updateCharacter, inventoryQueue } = useCharacterSheetSession();
  const [notice, setNotice] = useState<ActionNotice | null>(null);
  const current = state.kind === "loaded" ? state.character : null;

  const announce = useCallback((kind: ActionNotice["kind"], text: string) => {
    setNotice((previous) => ({ kind, text, id: (previous?.id ?? 0) + 1 }));
  }, []);

  const perform = useCallback(
    async <T extends Confirmed>({ change, request, describe, onFailure }: InventoryAction<T>) => {
      if (current) inventoryQueue.remember(current);
      updateCharacter(change);
      const settled = await inventoryQueue.enqueue(request);
      if (!settled) return;
      const { outcome, last } = settled;

      if (isConfirmed(outcome)) {
        inventoryQueue.confirm(outcome.character);
        if (last) updateCharacter(() => outcome.character);
        announce("success", describe(outcome));
        return;
      }
      inventoryQueue.discardWaiting();
      const confirmed = inventoryQueue.confirmed();
      if (confirmed) updateCharacter(() => confirmed);
      onFailure?.();
      if (outcome.kind === "unauthenticated") {
        router.replace(AUTH_ROUTES.login);
        return;
      }
      announce("error", outcome.message);
      refresh();
    },
    [announce, current, inventoryQueue, refresh, router, updateCharacter],
  );

  return { notice, perform };
}
