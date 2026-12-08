import { describe, expect, it } from "vitest";
import { backpackItems, EMPTY_BACKPACK, firstFreePlace, isBackpackFull, parseBackpack, sameSource } from "@/modules/character/backpack";
import { HAND_WRAPS, RED_GLOVES } from "@/modules/shop/__fixtures__/shop";
import { backpackOf } from "@/test/backpack";

describe("backpack", () => {
  it("parses six places with empty ones as null", () => {
    expect(parseBackpack([null, HAND_WRAPS, null, null, RED_GLOVES, null])).toEqual(backpackOf(null, HAND_WRAPS, null, null, RED_GLOVES));
    expect(parseBackpack(EMPTY_BACKPACK)).toEqual(EMPTY_BACKPACK);
  });

  it("rejects a list of another length or a broken item", () => {
    expect(parseBackpack([HAND_WRAPS])).toBeNull();
    expect(parseBackpack([...backpackOf(HAND_WRAPS), null])).toBeNull();
    expect(parseBackpack(backpackOf({ id: "1-1" }))).toBeNull();
    expect(parseBackpack(null)).toBeNull();
  });

  it("finds items, the first free place and a full backpack", () => {
    const backpack = backpackOf(HAND_WRAPS, null, RED_GLOVES);
    expect(backpackItems(backpack)).toEqual([HAND_WRAPS, RED_GLOVES]);
    expect(firstFreePlace(backpack)).toBe(1);
    expect(isBackpackFull(backpack)).toBe(false);
    expect(isBackpackFull(Array.from({ length: 6 }, () => HAND_WRAPS))).toBe(true);
    expect(firstFreePlace(Array.from({ length: 6 }, () => HAND_WRAPS))).toBeNull();
  });

  it("compares item sources by place", () => {
    expect(sameSource({ type: "backpack", index: 2 }, { type: "backpack", index: 2 })).toBe(true);
    expect(sameSource({ type: "backpack", index: 2 }, { type: "backpack", index: 3 })).toBe(false);
    expect(sameSource({ type: "slot", slot: "gloves" }, { type: "slot", slot: "gloves" })).toBe(true);
    expect(sameSource({ type: "slot", slot: "gloves" }, null)).toBe(false);
  });
});
