import { characterResponse } from "@/modules/character/__fixtures__/characterResponse";
import { afterEach, describe, expect, it, vi } from "vitest";
import { getJson, type ApiResult } from "@/lib/api/apiClient";
import { fetchMyCharacter } from "@/modules/character/myCharacter";
import { backpackOf } from "@/test/backpack";

vi.mock("@/lib/api/apiClient", () => ({ getJson: vi.fn() }));

const getJsonMock = vi.mocked(getJson);

const CHARACTER = {
  id: "c1",
  nick: "Cebulak",
  level: 3,
  maxHp: 45,
  experience: { current: 120, required: 300 },
  stats: { strength: 4, endurance: 2, technique: 1, charisma: 5 },
  bonuses: { strength: 0, endurance: 0, technique: 0, charisma: 0 },
  stamina: { current: 90, max: 100, nextPointInSeconds: 120 },
  fightPoints: { current: 10, max: 10, nextPointInSeconds: null },
  wallet: { onions: 1250, goldTeeth: 10, reach: 0, medals: 2 },
  appearance: { face: 3, hair: 1, beard: 7, skin: 4, tattoo: 0 },
  equipment: { gloves: null, shorts: null, shoes: null, accessory: null },
  backpack: backpackOf(),
};

const RESPONSE = characterResponse(CHARACTER);

function respond(status: number, body: unknown = null): ApiResult {
  return { kind: "response", status, body };
}

describe("fetchMyCharacter", () => {
  afterEach(() => {
    getJsonMock.mockReset();
  });

  it("returns the parsed character sheet", async () => {
    getJsonMock.mockResolvedValue(respond(200, { ...RESPONSE, "@context": "/api/contexts/Character" }));

    expect(await fetchMyCharacter()).toEqual({ kind: "loaded", character: CHARACTER });
    expect(getJsonMock).toHaveBeenCalledWith("/api/me/character");
  });

  it("keeps the items in the backpack", async () => {
    getJsonMock.mockResolvedValue(respond(200, { ...RESPONSE, backpack: backpackOf({ id: "1-1", slot: "gloves", tier: 1, level: 2, name: "Bandaże bokserskie", bonus: { stat: "strength", value: 1 }, price: 30, sellPrice: 7 }) }));

    expect(await fetchMyCharacter()).toEqual({ kind: "loaded", character: { ...CHARACTER, backpack: backpackOf({ id: "1-1", slot: "gloves", tier: 1, level: 2, name: "Bandaże bokserskie", bonus: { stat: "strength", value: 1 }, price: 30, sellPrice: 7 }) } });
  });

  it("keeps the worn items per slot", async () => {
    getJsonMock.mockResolvedValue(respond(200, { ...RESPONSE, equipment: { ...CHARACTER.equipment, gloves: { id: "1-1", slot: "gloves", tier: 1, level: 2, name: "Bandaże bokserskie", bonus: { stat: "strength", value: 1 }, price: 30, sellPrice: 7 } } }));

    expect(await fetchMyCharacter()).toEqual({ kind: "loaded", character: { ...CHARACTER, equipment: { ...CHARACTER.equipment, gloves: { id: "1-1", slot: "gloves", tier: 1, level: 2, name: "Bandaże bokserskie", bonus: { stat: "strength", value: 1 }, price: 30, sellPrice: 7 } } } });
  });

  it("accepts full stamina without a regeneration timer", async () => {
    const stamina = { current: 100, max: 100, nextPointInSeconds: null };
    getJsonMock.mockResolvedValue(respond(200, { ...RESPONSE, stamina }));

    expect(await fetchMyCharacter()).toEqual({ kind: "loaded", character: { ...CHARACTER, stamina } });
  });

  it.each([
    ["no character", respond(404), "missing"],
    ["expired session", respond(401), "unauthenticated"],
    ["server error", respond(500), "unavailable"],
    ["network error", { kind: "network-error" } as const, "unavailable"],
  ])("maps %s to %s", async (_, result, kind) => {
    getJsonMock.mockResolvedValue(result);

    expect(await fetchMyCharacter()).toEqual({ kind });
  });

  it.each([
    ["missing nick", { ...RESPONSE, nick: undefined }],
    ["text level", { ...RESPONSE, level: "3" }],
    ["missing stat", { ...RESPONSE, stats: { ...RESPONSE.stats, charisma: undefined } }],
    ["flat stats", { ...RESPONSE, stats: CHARACTER.stats }],
    ["total not matching base and items", { ...RESPONSE, stats: { ...RESPONSE.stats, strength: { base: 4, items: 1, total: 4 } } }],
    ["missing experience", { ...RESPONSE, experience: undefined }],
    ["missing stamina", { ...RESPONSE, stamina: undefined }],
    ["stamina above max", { ...RESPONSE, stamina: { current: 101, max: 100, nextPointInSeconds: null } }],
    ["text regeneration time", { ...RESPONSE, stamina: { current: 90, max: 100, nextPointInSeconds: "120" } }],
    ["missing regeneration time", { ...RESPONSE, stamina: { current: 90, max: 100 } }],
    ["missing fight points", { ...RESPONSE, fightPoints: undefined }],
    ["fight points above max", { ...RESPONSE, fightPoints: { current: 11, max: 10, nextPointInSeconds: null } }],
    ["text experience", { ...RESPONSE, experience: { current: "120", required: 300 } }],
    ["negative experience", { ...RESPONSE, experience: { current: -1, required: 300 } }],
    ["experience above threshold", { ...RESPONSE, experience: { current: 300, required: 300 } }],
    ["zero threshold", { ...RESPONSE, experience: { current: 0, required: 0 } }],
    ["negative amount", { ...RESPONSE, wallet: { ...CHARACTER.wallet, medals: -1 } }],
    ["unknown variant", { ...RESPONSE, appearance: { ...CHARACTER.appearance, skin: 5 } }],
    ["missing backpack", { ...RESPONSE, backpack: undefined }],
    ["missing equipment", { ...RESPONSE, equipment: undefined }],
    ["worn item without id", { ...RESPONSE, equipment: { ...CHARACTER.equipment, shoes: { name: "Buty bokserskie" } } }],
    ["item worn in the wrong slot", { ...RESPONSE, equipment: { ...CHARACTER.equipment, shoes: { id: "1-1", slot: "gloves", tier: 1, level: 2, name: "Bandaże bokserskie", bonus: { stat: "strength", value: 1 }, price: 30, sellPrice: 7 } } }],
    ["backpack item without id", { ...RESPONSE, backpack: backpackOf({ name: "Bandaże bokserskie" }) }],
    ["empty body", null],
  ])("treats a response with %s as unavailable", async (_, body) => {
    getJsonMock.mockResolvedValue(respond(200, body));

    expect(await fetchMyCharacter()).toEqual({ kind: "unavailable" });
  });
});
