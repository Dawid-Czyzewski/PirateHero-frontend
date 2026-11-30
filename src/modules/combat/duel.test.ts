import { afterEach, describe, expect, it, vi } from "vitest";
import { postJson, type ApiResult } from "@/lib/api/apiClient";
import { DUEL_WITH_KOSA, KOSA } from "@/modules/combat/__fixtures__/combat";
import { DUEL_ERRORS, startDuel, type DuelResult } from "@/modules/combat/duel";
import { attackerWon, leveledUp, signed } from "@/modules/combat/fight";

vi.mock("@/lib/api/apiClient", () => ({ postJson: vi.fn() }));

const postJsonMock = vi.mocked(postJson);

function respond(status: number, body: unknown = null): ApiResult {
  return { kind: "response", status, body };
}

describe("startDuel", () => {
  afterEach(() => {
    postJsonMock.mockReset();
  });

  it("posts the rival and returns the parsed fight", async () => {
    postJsonMock.mockResolvedValue(respond(200, DUEL_WITH_KOSA));

    expect(await startDuel(KOSA.id)).toEqual({ kind: "fought", fight: DUEL_WITH_KOSA });
    expect(postJsonMock).toHaveBeenCalledWith("/api/me/duels", { opponentId: KOSA.id });
  });

  it("passes the server's Polish reason when fight points run out", async () => {
    postJsonMock.mockResolvedValue(respond(409, { detail: "Za mało punktów walki: potrzeba 1, masz 0." }));

    expect(await startDuel(KOSA.id)).toEqual({ kind: "failure", reason: "no-fight-points", message: "Za mało punktów walki: potrzeba 1, masz 0." });
  });

  it.each<[string, ApiResult, DuelResult]>([
    ["no fight points without detail", respond(409), { kind: "failure", reason: "no-fight-points", message: DUEL_ERRORS["no-fight-points"] }],
    ["unknown rival", respond(404, { detail: "Opponent not found." }), { kind: "failure", reason: "not-found", message: DUEL_ERRORS["not-found"] }],
    ["rejected id", respond(422, { detail: "opponentId: This is not a valid UUID." }), { kind: "failure", reason: "invalid", message: DUEL_ERRORS.invalid }],
    ["server error", respond(500), { kind: "failure", reason: "unexpected", message: DUEL_ERRORS.unexpected }],
    ["negative experience", respond(200, { ...DUEL_WITH_KOSA, reward: { experience: -1, onions: 0, medals: 0 } }), { kind: "failure", reason: "unexpected", message: DUEL_ERRORS.unexpected }],
    ["old npc shape", respond(200, { ...DUEL_WITH_KOSA, winner: "npc" }), { kind: "failure", reason: "unexpected", message: DUEL_ERRORS.unexpected }],
    ["network error", { kind: "network-error" }, { kind: "failure", reason: "network", message: DUEL_ERRORS.network }],
    ["expired session", respond(401), { kind: "unauthenticated" }],
  ])("maps %s", async (_, response, expected) => {
    postJsonMock.mockResolvedValue(response);

    expect(await startDuel(KOSA.id)).toEqual(expected);
  });

  it("accepts lost medals in the reward", async () => {
    const lost = { ...DUEL_WITH_KOSA, winner: "defender", reward: { experience: 6, onions: 0, medals: -5 }, medals: { before: 5, after: 0 } };
    postJsonMock.mockResolvedValue(respond(200, lost));

    expect(await startDuel(KOSA.id)).toEqual({ kind: "fought", fight: lost });
  });
});

describe("fight helpers", () => {
  it("tells who won, whether the player levelled up and signs changes", () => {
    expect(attackerWon(DUEL_WITH_KOSA)).toBe(true);
    expect(leveledUp(DUEL_WITH_KOSA)).toBe(false);
    expect(leveledUp({ ...DUEL_WITH_KOSA, level: { before: 1, after: 2 } })).toBe(true);
    expect([signed(10), signed(-5), signed(0)]).toEqual(["+10", "-5", "0"]);
  });
});
