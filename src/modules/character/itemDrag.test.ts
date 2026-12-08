import { describe, expect, it, vi } from "vitest";
import { EMPTY_EQUIPMENT } from "@/modules/character/item";
import { dropAction, isSourcePlace, parseTargetKey, performDrop, targetKey, type DropTarget, type Inventory } from "@/modules/character/itemDrag";
import { GOLD_CHAIN, HAND_WRAPS, RED_GLOVES } from "@/modules/shop/__fixtures__/shop";
import { backpackOf } from "@/test/backpack";

const INVENTORY: Inventory = { onions: 100, backpack: backpackOf(HAND_WRAPS, null, GOLD_CHAIN), equipment: EMPTY_EQUIPMENT };
const FULL: Inventory = { ...INVENTORY, backpack: Array.from({ length: 6 }, () => GOLD_CHAIN) };
const WEARING_WRAPS: Inventory = { ...INVENTORY, equipment: { ...EMPTY_EQUIPMENT, gloves: HAND_WRAPS } };

const place = (index: number): DropTarget => ({ kind: "backpack", index });
const SELL: DropTarget = { kind: "sell" };
const GLOVES: DropTarget = { kind: "slot", slot: "gloves" };
const SHOES: DropTarget = { kind: "slot", slot: "shoes" };

describe("dropAction from the shop", () => {
  const source = { origin: "shop", item: RED_GLOVES } as const;

  it("buys into the chosen empty place or straight into the matching slot", () => {
    expect(dropAction(source, place(1), INVENTORY)).toEqual({ type: "buy", item: RED_GLOVES, target: { type: "backpack", index: 1 } });
    expect(dropAction(source, GLOVES, INVENTORY)).toEqual({ type: "buy", item: RED_GLOVES, target: { type: "slot", slot: "gloves" } });
  });

  it("refuses a taken place, another slot, the sell zone and a price above the wallet", () => {
    expect(dropAction(source, place(0), INVENTORY)).toBeNull();
    expect(dropAction(source, SHOES, INVENTORY)).toBeNull();
    expect(dropAction(source, SELL, INVENTORY)).toBeNull();
    expect(dropAction({ origin: "shop", item: GOLD_CHAIN }, place(1), { ...INVENTORY, onions: 199 })).toBeNull();
  });

  it("needs a free place for the worn item unless the slot is empty", () => {
    expect(dropAction(source, GLOVES, FULL)).toEqual({ type: "buy", item: RED_GLOVES, target: { type: "slot", slot: "gloves" } });
    expect(dropAction(source, GLOVES, { ...WEARING_WRAPS, backpack: FULL.backpack })).toBeNull();
  });
});

describe("dropAction for backpack items", () => {
  const source = { origin: "backpack", item: HAND_WRAPS, index: 0 } as const;

  it("equips only into the matching slot", () => {
    expect(dropAction(source, GLOVES, INVENTORY)).toEqual({ type: "equip", item: HAND_WRAPS, index: 0 });
    expect(dropAction(source, SHOES, INVENTORY)).toBeNull();
  });

  it("moves to another place and ignores its own place", () => {
    expect(dropAction(source, place(4), INVENTORY)).toEqual({ type: "move", item: HAND_WRAPS, from: 0, to: 4 });
    expect(dropAction(source, place(2), INVENTORY)).toEqual({ type: "move", item: HAND_WRAPS, from: 0, to: 2 });
    expect(dropAction(source, place(0), INVENTORY)).toBeNull();
    expect(isSourcePlace(source, place(0))).toBe(true);
    expect(isSourcePlace(source, place(1))).toBe(false);
  });

  it("sells from its place", () => {
    expect(dropAction(source, SELL, INVENTORY)).toEqual({ type: "sell", item: HAND_WRAPS, source: { type: "backpack", index: 0 } });
  });
});

describe("dropAction for worn items", () => {
  const source = { origin: "slot", item: HAND_WRAPS } as const;

  it("unequips into an empty place or swaps with an item of the same slot", () => {
    const withGloves: Inventory = { ...WEARING_WRAPS, backpack: backpackOf(null, RED_GLOVES, GOLD_CHAIN) };
    expect(dropAction(source, place(0), withGloves)).toEqual({ type: "unequip", item: HAND_WRAPS, index: 0 });
    expect(dropAction(source, place(1), withGloves)).toEqual({ type: "unequip", item: HAND_WRAPS, index: 1 });
  });

  it("refuses a place with an item of another slot and other slots", () => {
    expect(dropAction(source, place(2), WEARING_WRAPS)).toBeNull();
    expect(dropAction(source, GLOVES, WEARING_WRAPS)).toBeNull();
  });

  it("sells from its slot", () => {
    expect(dropAction(source, SELL, WEARING_WRAPS)).toEqual({ type: "sell", item: HAND_WRAPS, source: { type: "slot", slot: "gloves" } });
  });
});

describe("target keys", () => {
  it("round-trips every target and rejects unknown keys", () => {
    for (const target of [place(0), place(5), SELL, GLOVES, SHOES]) expect(parseTargetKey(targetKey(target))).toEqual(target);
    expect(parseTargetKey("slot:hat")).toBeNull();
    expect(parseTargetKey("backpack:6")).toBeNull();
    expect(parseTargetKey("backpack")).toBeNull();
  });
});

describe("performDrop", () => {
  it("routes each action to its handler", () => {
    const handlers = { buy: vi.fn(), equip: vi.fn(), unequip: vi.fn(), move: vi.fn(), sell: vi.fn() };
    performDrop({ type: "buy", item: RED_GLOVES, target: { type: "slot", slot: "gloves" } }, handlers);
    performDrop({ type: "equip", item: RED_GLOVES, index: 2 }, handlers);
    performDrop({ type: "unequip", item: HAND_WRAPS, index: 4 }, handlers);
    performDrop({ type: "move", item: GOLD_CHAIN, from: 1, to: 3 }, handlers);
    performDrop({ type: "sell", item: HAND_WRAPS, source: { type: "slot", slot: "gloves" } }, handlers);
    expect(handlers.buy).toHaveBeenCalledWith(RED_GLOVES, { type: "slot", slot: "gloves" });
    expect(handlers.equip).toHaveBeenCalledWith(RED_GLOVES, 2);
    expect(handlers.unequip).toHaveBeenCalledWith(HAND_WRAPS, 4);
    expect(handlers.move).toHaveBeenCalledWith(GOLD_CHAIN, 1, 3);
    expect(handlers.sell).toHaveBeenCalledWith(HAND_WRAPS, { type: "slot", slot: "gloves" });
  });
});
