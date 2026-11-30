import { afterEach, describe, expect, it, vi } from "vitest";
import { getJson, type ApiResult } from "@/lib/api/apiClient";
import { KOSA, MLODY_WILK, REKIN } from "@/modules/combat/__fixtures__/combat";
import { isHardFor } from "@/modules/combat/opponent";
import { fetchOpponents } from "@/modules/combat/opponents";
import { parseOpponent } from "@/modules/combat/parseOpponent";

vi.mock("@/lib/api/apiClient", () => ({ getJson: vi.fn() }));

const getJsonMock = vi.mocked(getJson);

function respond(status: number, body: unknown = null): ApiResult {
  return { kind: "response", status, body };
}

describe("fetchOpponents", () => {
  afterEach(() => {
    getJsonMock.mockReset();
  });

  it("loads the rivals from the API", async () => {
    getJsonMock.mockResolvedValue(respond(200, [KOSA, MLODY_WILK, REKIN]));

    expect(await fetchOpponents()).toEqual({ kind: "loaded", opponents: [KOSA, MLODY_WILK, REKIN] });
    expect(getJsonMock).toHaveBeenCalledWith("/api/me/opponents");
  });

  it.each<[string, ApiResult, string]>([
    ["expired session", respond(401), "unauthenticated"],
    ["no own character", respond(404), "missing"],
    ["server error", respond(500), "unavailable"],
    ["network error", { kind: "network-error" }, "unavailable"],
    ["not a list", respond(200, { member: [] }), "unavailable"],
    ["broken rival", respond(200, [{ ...KOSA, medals: -1 }]), "unavailable"],
  ])("reports %s", async (_, response, kind) => {
    getJsonMock.mockResolvedValue(response);

    expect((await fetchOpponents()).kind).toBe(kind);
  });
});

describe("opponent rules", () => {
  it("accepts only rivals identified by a character uuid", () => {
    expect(parseOpponent(KOSA)).toEqual(KOSA);
    expect(parseOpponent({ ...KOSA, id: "kosa" })).toBeNull();
    expect(parseOpponent({ ...KOSA, level: 0 })).toBeNull();
  });

  it("marks rivals above the player's level as hard", () => {
    expect(isHardFor(MLODY_WILK, 2)).toBe(false);
    expect(isHardFor(MLODY_WILK, 1)).toBe(true);
  });
});
