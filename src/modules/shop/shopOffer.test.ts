import { describe, expect, it } from "vitest";
import { GOLD_CHAIN, HAND_WRAPS, OFFER, RED_GLOVES } from "@/modules/shop/__fixtures__/shop";
import { isBackpackFull, parseShopOffer, purchaseBlockedHint, restockLabel, withoutItem } from "@/modules/shop/shopOffer";

describe("shop offer", () => {
  it("empties the tile of a sold item", () => {
    expect(withoutItem(OFFER, RED_GLOVES.id).tiles).toEqual([HAND_WRAPS, null, OFFER.tiles[2], GOLD_CHAIN, null, null]);
  });

  it("explains why the buy button is locked", () => {
    expect(purchaseBlockedHint(GOLD_CHAIN, 150, false)).toBe("Brakuje 50 Cebulionów");
    expect(purchaseBlockedHint(HAND_WRAPS, 150, true)).toBe("Plecak pełny");
    expect(purchaseBlockedHint(HAND_WRAPS, 150, false)).toBeNull();
  });

  it("knows when the backpack is full", () => {
    expect(isBackpackFull(Array.from({ length: 16 }, () => HAND_WRAPS))).toBe(true);
    expect(isBackpackFull([HAND_WRAPS])).toBe(false);
  });

  it.each([
    [12000, "Nowa dostawa za 3 h 20 min"],
    [7200, "Nowa dostawa za 2 h"],
    [59, "Nowa dostawa za 1 min"],
  ])("labels %i seconds to restock", (seconds, label) => {
    expect(restockLabel(seconds)).toBe(label);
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
    ["negative countdown", { ...OFFER, secondsToRestock: -1 }],
  ])("rejects an offer with %s", (_, body) => {
    expect(parseShopOffer(body)).toBeNull();
  });
});
