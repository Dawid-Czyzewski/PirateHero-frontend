import { getJson } from "@/lib/api/apiClient";
import { HttpStatus, isSuccessful } from "@/lib/api/http";
import type { Opponent } from "@/modules/combat/opponent";
import { parseOpponentList } from "@/modules/combat/parseOpponent";

export type OpponentsResult =
  | { kind: "loaded"; opponents: Opponent[] }
  | { kind: "missing" }
  | { kind: "unauthenticated" }
  | { kind: "unavailable" };

export const OPPONENTS_PATH = "/api/me/opponents";

const UNAVAILABLE: OpponentsResult = { kind: "unavailable" };

export async function fetchOpponents(): Promise<OpponentsResult> {
  const result = await getJson(OPPONENTS_PATH);
  if (result.kind === "network-error") return UNAVAILABLE;
  if (result.status === HttpStatus.unauthorized) return { kind: "unauthenticated" };
  if (result.status === HttpStatus.notFound) return { kind: "missing" };

  const opponents = isSuccessful(result) ? parseOpponentList(result.body) : null;
  return opponents ? { kind: "loaded", opponents } : UNAVAILABLE;
}
