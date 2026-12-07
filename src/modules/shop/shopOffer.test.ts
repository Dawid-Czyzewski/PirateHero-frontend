import { describe, expect, it } from "vitest";
import { GOLD_CHAIN, HAND_WRAPS, OFFER, RED_GLOVES } from "@/modules/shop/__fixtures__/shop";
import { isBackpackFull, parseShopOffer, freeRerollLabel, withoutItem } from "@/modules/shop/shopOffer";

describe("shop offer", () => {
  it("empties the tile of a sold item", () => {
    expect(withoutItem(OFFER, RED_GLOVES.id).tiles).toEqual([HAND_WRAPS, null, OFFER.tiles[2], GOLD_CHAIN, null, null]);
  });

  it("knows when the backpack is full", () => {
    expect(isBackpackFull(Array.from({ length: 6 }, () => HAND_WRAPS))).toBe(true);
    expect(isBackpackFull([HAND_WRAPS])).toBe(false);
  });

  it.each([
    [0, "Darmowe odświeżenie"],
    [12000, "Darmowe za 03:20:00"],
    [86400, "Darmowe za 24:00:00"],
    [59, "Darmowe za 00:00:59"],
  ])("labels %i seconds to the free reroll", (seconds, label) => {
    expect(freeRerollLabel(seconds)).toBe(label);
  });

  it("parses the offer with sold tiles", () => {
    expect(parseShopOffer({ ...OFFER, "@type": "ShopOffer" })).toEqual(OFFER);
  });

  it.each([
    ["missing tiles", { ...OFFER, tiles: undefined }],
    ["broken tile", { ...OFFER, tiles: [{ id: "1-1" }] }],
    ["tier above 3", { ...OFFER, tiles: [{ ...HAND_WRAPS, tier: 4 }] }],
    ["level zero", { ...OFFER, tiles: [{ ...HAND_WRAPS, level: 0 }] }],
    ["unknown stat", { ...OFFER, tiles: [{ ...HAND_WRAPS, bonus: { stat: "speed", value: 1 } }] }],
    ["negative countdown", { ...OFFER, freeRerollInSeconds: -1 }],
  ])("rejects an offer with %s", (_, body) => {
    expect(parseShopOffer(body)).toBeNull();
  });
});
