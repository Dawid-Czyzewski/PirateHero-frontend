import { characterResponse } from "@/modules/character/__fixtures__/characterResponse";
import { afterEach, describe, expect, it, vi } from "vitest";
import { getJson, postJson, type ApiResult } from "@/lib/api/apiClient";
import { HAND_WRAPS, OFFER } from "@/modules/shop/__fixtures__/shop";
import { fetchShopOffer, purchaseItem, rerollShop, SHOP_ERRORS, type RerollResult, type ShopOfferResult } from "@/modules/shop/shopApi";
import type { CharacterActionResult } from "@/modules/character/characterAction";
import { backpackOf } from "@/test/backpack";

vi.mock("@/lib/api/apiClient", () => ({ getJson: vi.fn(), postJson: vi.fn() }));

const getJsonMock = vi.mocked(getJson);
const postJsonMock = vi.mocked(postJson);

const CHARACTER = {
  id: "c1",
  nick: "Cebulak",
  level: 2,
  maxHp: 20,
  experience: { current: 0, required: 200 },
  stats: { strength: 1, endurance: 1, technique: 1, charisma: 1 },
  bonuses: { strength: 0, endurance: 0, technique: 0, charisma: 0 },
  stamina: { current: 100, max: 100, nextPointInSeconds: null },
  fightPoints: { current: 10, max: 10, nextPointInSeconds: null },
  wallet: { onions: 70, goldTeeth: 10, reach: 0, medals: 0 },
  appearance: { face: 0, hair: 0, beard: 0, skin: 0, tattoo: 0 },
  equipment: { gloves: null, shorts: null, shoes: null, accessory: null },
  backpack: backpackOf(HAND_WRAPS),
};

function respond(status: number, body: unknown = null): ApiResult {
  return { kind: "response", status, body };
}

describe("fetchShopOffer", () => {
  afterEach(() => {
    getJsonMock.mockReset();
  });

  it("loads the offer of the player", async () => {
    getJsonMock.mockResolvedValue(respond(200, OFFER));

    expect(await fetchShopOffer()).toEqual({ kind: "loaded", offer: OFFER });
    expect(getJsonMock).toHaveBeenCalledWith("/api/me/shop");
  });

  it.each<[string, ApiResult, ShopOfferResult]>([
    ["expired session", respond(401), { kind: "unauthenticated" }],
    ["missing character", respond(404), { kind: "missing" }],
    ["server error", respond(500), { kind: "unavailable" }],
    ["broken offer", respond(200, { tiles: "none" }), { kind: "unavailable" }],
    ["network error", { kind: "network-error" }, { kind: "unavailable" }],
  ])("maps %s", async (_, response, expected) => {
    getJsonMock.mockResolvedValue(response);

    expect(await fetchShopOffer()).toEqual(expected);
  });
});

describe("purchaseItem", () => {
  afterEach(() => {
    postJsonMock.mockReset();
  });

  it("posts the tile and returns the updated character", async () => {
    postJsonMock.mockResolvedValue(respond(200, characterResponse(CHARACTER)));

    expect(await purchaseItem("1-1")).toEqual({ kind: "updated", character: CHARACTER });
    expect(postJsonMock).toHaveBeenCalledWith("/api/me/shop/purchases", { itemId: "1-1", target: { type: "backpack" } });
  });

  it.each<[string, ApiResult, CharacterActionResult]>([
    [
      "missing onions",
      respond(409, { detail: "Za mało Cebulionów: potrzeba 80, masz 70." }),
      { kind: "failure", reason: "refused", message: "Za mało Cebulionów: potrzeba 80, masz 70." },
    ],
    [
      "full backpack",
      respond(409, { detail: "Plecak jest pełny (16 przedmiotów)." }),
      { kind: "failure", reason: "refused", message: "Plecak jest pełny (16 przedmiotów)." },
    ],
    ["conflict without detail", respond(409), { kind: "failure", reason: "refused", message: SHOP_ERRORS.refused }],
    [
      "sold out",
      respond(404, { detail: "Tego przedmiotu nie ma w ofercie sklepu." }),
      { kind: "failure", reason: "not-found", message: SHOP_ERRORS["not-found"] },
    ],
    ["rejected body", respond(422), { kind: "failure", reason: "invalid", message: SHOP_ERRORS.invalid }],
    ["server error", respond(503), { kind: "failure", reason: "unexpected", message: SHOP_ERRORS.unexpected }],
    ["broken character", respond(200, { id: "c1" }), { kind: "failure", reason: "unexpected", message: SHOP_ERRORS.unexpected }],
    ["network error", { kind: "network-error" }, { kind: "failure", reason: "network", message: SHOP_ERRORS.network }],
    ["expired session", respond(401), { kind: "unauthenticated" }],
  ])("maps %s", async (_, response, expected) => {
    postJsonMock.mockResolvedValue(response);

    expect(await purchaseItem("1-2")).toEqual(expected);
  });
});

describe("rerollShop", () => {
  afterEach(() => {
    postJsonMock.mockReset();
  });

  it("asks for new stock and returns the offer", async () => {
    postJsonMock.mockResolvedValue(respond(200, OFFER));

    expect(await rerollShop()).toEqual({ kind: "rerolled", offer: OFFER });
    expect(postJsonMock).toHaveBeenCalledWith("/api/me/shop/reroll", {});
  });

  it.each<[string, ApiResult, RerollResult]>([
    [
      "no gold teeth",
      respond(409, { detail: "Za mało Złotych Zębów: potrzeba 1, masz 0." }),
      { kind: "failure", reason: "refused", message: "Za mało Złotych Zębów: potrzeba 1, masz 0." },
    ],
    ["server error", respond(500), { kind: "failure", reason: "unexpected", message: SHOP_ERRORS.unexpected }],
    ["expired session", respond(401), { kind: "unauthenticated" }],
  ])("maps %s", async (_, response, expected) => {
    postJsonMock.mockResolvedValue(response);

    expect(await rerollShop()).toEqual(expected);
  });
});
