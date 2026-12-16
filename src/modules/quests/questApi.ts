import { getJson, postJson, type ApiResult } from "@/lib/api/apiClient";
import { HttpStatus, isSuccessful } from "@/lib/api/http";
import { isObject } from "@/lib/api/json";
import { parseQuestBoard, parseQuestClaim, type QuestBoard, type QuestClaim } from "@/modules/quests/quest";

export const QUESTS_PATH = "/api/me/quests";

export const START_QUEST_PATH = `${QUESTS_PATH}/start`;

export const CLAIM_QUEST_PATH = `${QUESTS_PATH}/claim`;

export const SPEED_UP_QUEST_PATH = `${QUESTS_PATH}/speedup`;

export type QuestErrorCode =
  | "quest_active"
  | "quest_in_progress"
  | "quest_not_active"
  | "quest_already_finished"
  | "quest_offer_not_found"
  | "not_enough_quest_energy"
  | "backpack_full"
  | "not_enough_gold_teeth"
  | "character_not_found"
  | "network"
  | "unexpected";

export type QuestFailure = { kind: "failure"; code: QuestErrorCode; message: string };

export type Unauthenticated = { kind: "unauthenticated" };

export type QuestBoardResult = { kind: "loaded"; board: QuestBoard } | { kind: "missing" } | Unauthenticated | { kind: "unavailable" };

export type QuestBoardUpdate = { kind: "updated"; board: QuestBoard } | Unauthenticated | QuestFailure;

export type QuestClaimResult = { kind: "claimed"; claim: QuestClaim } | Unauthenticated | QuestFailure;

export const QUEST_MESSAGES: Record<QuestErrorCode, string> = {
  quest_active: "Masz już misję w toku. Odbierz ją, zanim weźmiesz następne.",
  quest_in_progress: "Misja jeszcze trwa. Poczekaj do końca odliczania.",
  quest_not_active: "Nie masz teraz żadnej misji w toku.",
  quest_already_finished: "Ta misja już się skończyła. Odbierz nagrodę.",
  quest_offer_not_found: "Tej misji nie ma już na tablicy. Odświeżamy oferty.",
  not_enough_quest_energy: "Za mało energii misji. Poczekaj, aż się odnowi, albo wybierz krótszą misję.",
  backpack_full: "Plecak jest pełny. Załóż albo sprzedaj przedmiot i odbierz nagrodę jeszcze raz. Misja poczeka.",
  not_enough_gold_teeth: "Za mało Złotych Zębów na przyspieszenie misji.",
  character_not_found: "Najpierw stwórz postać.",
  network: "Brak połączenia z serwerem. Sprawdź internet i spróbuj ponownie.",
  unexpected: "Serwer ma chwilowy problem. Spróbuj ponownie za moment.",
};

const KNOWN_CODES = new Set<string>(Object.keys(QUEST_MESSAGES));

function isQuestErrorCode(value: unknown): value is QuestErrorCode {
  return typeof value === "string" && KNOWN_CODES.has(value);
}

export function questFailure(code: QuestErrorCode): QuestFailure {
  return { kind: "failure", code, message: QUEST_MESSAGES[code] };
}

function failureOf(result: ApiResult): QuestFailure | Unauthenticated {
  if (result.kind === "network-error") return questFailure("network");
  if (result.status === HttpStatus.unauthorized) return { kind: "unauthenticated" };
  const code = isObject(result.body) ? result.body.code : null;
  return questFailure(isQuestErrorCode(code) ? code : "unexpected");
}

function boardUpdate(result: ApiResult): QuestBoardUpdate {
  const board = isSuccessful(result) ? parseQuestBoard(result.body) : null;
  if (board) return { kind: "updated", board };
  return isSuccessful(result) ? questFailure("unexpected") : failureOf(result);
}

export async function fetchQuestBoard(): Promise<QuestBoardResult> {
  const result = await getJson(QUESTS_PATH);
  if (result.kind === "network-error") return { kind: "unavailable" };
  if (result.status === HttpStatus.unauthorized) return { kind: "unauthenticated" };
  if (result.status === HttpStatus.notFound) return { kind: "missing" };
  const board = isSuccessful(result) ? parseQuestBoard(result.body) : null;
  return board ? { kind: "loaded", board } : { kind: "unavailable" };
}

export async function startQuest(offerId: string): Promise<QuestBoardUpdate> {
  return boardUpdate(await postJson(START_QUEST_PATH, { offerId }));
}

export async function speedUpQuest(): Promise<QuestBoardUpdate> {
  return boardUpdate(await postJson(SPEED_UP_QUEST_PATH, {}));
}

export async function claimQuest(): Promise<QuestClaimResult> {
  const result = await postJson(CLAIM_QUEST_PATH, {});
  const claim = isSuccessful(result) ? parseQuestClaim(result.body) : null;
  if (claim) return { kind: "claimed", claim };
  return isSuccessful(result) ? questFailure("unexpected") : failureOf(result);
}
