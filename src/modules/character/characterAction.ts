import type { ApiResult } from "@/lib/api/apiClient";
import { HttpStatus, isSuccessful } from "@/lib/api/http";
import { isObject } from "@/lib/api/json";
import type { CharacterSheet } from "@/modules/character/characterSheet";
import { parseCharacterSheet } from "@/modules/character/parseCharacterSheet";

export type ActionFailure = "not-found" | "refused" | "invalid" | "network" | "unexpected";

export type ActionFailed = { kind: "failure"; reason: ActionFailure; message: string };

export type Unauthenticated = { kind: "unauthenticated" };

export type CharacterActionResult = { kind: "updated"; character: CharacterSheet } | Unauthenticated | ActionFailed;

export type ActionMessages = Record<ActionFailure, string>;

const FAILURE_BY_STATUS: Partial<Record<number, ActionFailure>> = {
  [HttpStatus.notFound]: "not-found",
  [HttpStatus.conflict]: "refused",
  [HttpStatus.unprocessable]: "invalid",
};

export function actionFailure(reason: ActionFailure, messages: ActionMessages, body: unknown = null): ActionFailed {
  const detail = reason === "refused" && isObject(body) && typeof body.detail === "string" ? body.detail : null;
  return { kind: "failure", reason, message: detail ?? messages[reason] };
}

export function knownActionFailure(result: ApiResult, messages: ActionMessages): ActionFailed | Unauthenticated | null {
  if (result.kind === "network-error") return actionFailure("network", messages);
  if (result.status === HttpStatus.unauthorized) return { kind: "unauthenticated" };
  const known = FAILURE_BY_STATUS[result.status];
  return known ? actionFailure(known, messages, result.body) : null;
}

export function characterActionResult(result: ApiResult, messages: ActionMessages): CharacterActionResult {
  const known = knownActionFailure(result, messages);
  if (known) return known;
  const character = result.kind === "response" && isSuccessful(result) ? parseCharacterSheet(result.body) : null;
  return character ? { kind: "updated", character } : actionFailure("unexpected", messages);
}
