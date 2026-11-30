import { postJson } from "@/lib/api/apiClient";
import { HttpStatus, isSuccessful } from "@/lib/api/http";
import { isObject } from "@/lib/api/json";
import type { Fight } from "@/modules/combat/fight";
import { parseFight } from "@/modules/combat/parseFight";

export type DuelFailure = "not-found" | "no-fight-points" | "invalid" | "network" | "unexpected";

export type DuelResult = { kind: "fought"; fight: Fight } | { kind: "unauthenticated" } | { kind: "failure"; reason: DuelFailure; message: string };

export const DUELS_PATH = "/api/me/duels";

export const DUEL_ERRORS: Record<DuelFailure, string> = {
  "not-found": "Ten rywal nie jest już dostępny. Wybierz innego.",
  "no-fight-points": "Za mało punktów walki. Poczekaj, aż się odnowią.",
  invalid: "Nie udało się rozpocząć tej walki. Odśwież listę rywali i spróbuj ponownie.",
  network: "Brak połączenia z serwerem. Sprawdź internet i spróbuj ponownie.",
  unexpected: "Serwer ma chwilowy problem. Spróbuj ponownie za moment.",
};

const FAILURE_BY_STATUS: Partial<Record<number, DuelFailure>> = {
  [HttpStatus.notFound]: "not-found",
  [HttpStatus.conflict]: "no-fight-points",
  [HttpStatus.unprocessable]: "invalid",
};

const SERVER_EXPLAINED: readonly DuelFailure[] = ["no-fight-points"];

function failure(reason: DuelFailure, body: unknown = null): DuelResult {
  const detail = isObject(body) && typeof body.detail === "string" && SERVER_EXPLAINED.includes(reason) ? body.detail : null;
  return { kind: "failure", reason, message: detail ?? DUEL_ERRORS[reason] };
}

export async function startDuel(opponentId: string): Promise<DuelResult> {
  const result = await postJson(DUELS_PATH, { opponentId });
  if (result.kind === "network-error") return failure("network");
  if (result.status === HttpStatus.unauthorized) return { kind: "unauthenticated" };

  const known = FAILURE_BY_STATUS[result.status];
  if (known) return failure(known, result.body);

  const fight = isSuccessful(result) ? parseFight(result.body) : null;
  return fight ? { kind: "fought", fight } : failure("unexpected");
}
