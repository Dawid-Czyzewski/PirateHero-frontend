import { characterResponse } from "@/modules/character/__fixtures__/characterResponse";
import { afterEach, describe, expect, it, vi } from "vitest";
import { postJson, type ApiResult } from "@/lib/api/apiClient";
import type { CharacterActionResult } from "@/modules/character/characterAction";
import { EQUIPMENT_ERRORS, equipItem, unequipItem } from "@/modules/character/equipmentApi";

vi.mock("@/lib/api/apiClient", () => ({ postJson: vi.fn() }));

const postJsonMock = vi.mocked(postJson);

const WRAPS = { id: "1-1", slot: "gloves", tier: 1, level: 1, name: "Bandaże bokserskie", bonus: { stat: "strength", value: 1 }, price: 15, sellPrice: 3 };

const CHARACTER = {
  id: "c1",
  nick: "Cebulak",
  level: 1,
  maxHp: 15,
  experience: { current: 0, required: 100 },
  stats: { strength: 1, endurance: 1, technique: 1, charisma: 1 },
  bonuses: { strength: 1, endurance: 0, technique: 0, charisma: 0 },
  stamina: { current: 100, max: 100, nextPointInSeconds: null },
  fightPoints: { current: 10, max: 10, nextPointInSeconds: null },
  wallet: { onions: 85, goldTeeth: 10, reach: 0, medals: 0 },
  appearance: { face: 0, hair: 0, beard: 0, skin: 0, tattoo: 0 },
  equipment: { gloves: WRAPS, shorts: null, shoes: null, accessory: null },
  backpack: [],
};

function respond(status: number, body: unknown = null): ApiResult {
  return { kind: "response", status, body };
}

describe("equipment service", () => {
  afterEach(() => {
    postJsonMock.mockReset();
  });

  it("equips an item from the backpack", async () => {
    postJsonMock.mockResolvedValue(respond(200, characterResponse(CHARACTER)));

    expect(await equipItem("1-1")).toEqual({ kind: "updated", character: CHARACTER });
    expect(postJsonMock).toHaveBeenCalledWith("/api/me/equipment/equip", { itemId: "1-1" });
  });

  it("takes off the item of a slot", async () => {
    postJsonMock.mockResolvedValue(respond(200, characterResponse({ ...CHARACTER, equipment: { ...CHARACTER.equipment, gloves: null }, backpack: [WRAPS] })));

    expect((await unequipItem("gloves")).kind).toBe("updated");
    expect(postJsonMock).toHaveBeenCalledWith("/api/me/equipment/unequip", { slot: "gloves" });
  });

  it.each<[string, ApiResult, CharacterActionResult]>([
    ["missing item", respond(404, { detail: "Nie masz tego przedmiotu w plecaku." }), { kind: "failure", reason: "not-found", message: EQUIPMENT_ERRORS["not-found"] }],
    ["full backpack", respond(409, { detail: "Plecak jest pełny (16 przedmiotów)." }), { kind: "failure", reason: "refused", message: "Plecak jest pełny (16 przedmiotów)." }],
    ["empty slot", respond(409, { detail: "W tym slocie nic nie masz." }), { kind: "failure", reason: "refused", message: "W tym slocie nic nie masz." }],
    ["rejected body", respond(422), { kind: "failure", reason: "invalid", message: EQUIPMENT_ERRORS.invalid }],
    ["server error", respond(500), { kind: "failure", reason: "unexpected", message: EQUIPMENT_ERRORS.unexpected }],
    ["network error", { kind: "network-error" }, { kind: "failure", reason: "network", message: EQUIPMENT_ERRORS.network }],
    ["expired session", respond(401), { kind: "unauthenticated" }],
  ])("maps %s", async (_, response, expected) => {
    postJsonMock.mockResolvedValue(response);

    expect(await unequipItem("shoes")).toEqual(expected);
  });
});
