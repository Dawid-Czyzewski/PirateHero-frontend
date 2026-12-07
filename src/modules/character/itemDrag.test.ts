import { describe, expect, it, vi } from "vitest";
import { EMPTY_EQUIPMENT } from "@/modules/character/item";
import { dropAction, parseTargetKey, performDrop, targetKey, type DropTarget, type Inventory } from "@/modules/character/itemDrag";
import { GOLD_CHAIN, HAND_WRAPS, RED_GLOVES } from "@/modules/shop/__fixtures__/shop";

const INVENTORY: Inventory = { onions: 100, backpackSize: 2, equipment: EMPTY_EQUIPMENT };
const FULL: Inventory = { ...INVENTORY, backpackSize: 6 };
const WEARING_WRAPS: Inventory = { ...INVENTORY, equipment: { ...EMPTY_EQUIPMENT, gloves: HAND_WRAPS } };

const BACKPACK: DropTarget = { kind: "backpack" };
const SELL: DropTarget = { kind: "sell" };
const GLOVES: DropTarget = { kind: "slot", slot: "gloves" };
const SHOES: DropTarget = { kind: "slot", slot: "shoes" };

describe("dropAction from the shop", () => {
  const source = { origin: "shop", item: RED_GLOVES } as const;

  it("buys into the backpack or straight into the matching slot", () => {
    expect(dropAction(source, BACKPACK, INVENTORY)).toEqual({ type: "buy", item: RED_GLOVES, target: "backpack" });
    expect(dropAction(source, GLOVES, INVENTORY)).toEqual({ type: "buy", item: RED_GLOVES, target: "gloves" });
  });

  it("refuses another slot, the sell zone and a price above the wallet", () => {
    expect(dropAction(source, SHOES, INVENTORY)).toBeNull();
    expect(dropAction(source, SELL, INVENTORY)).toBeNull();
    expect(dropAction({ origin: "shop", item: GOLD_CHAIN }, BACKPACK, { ...INVENTORY, onions: 199 })).toBeNull();
  });

  it("needs backpack room unless the slot is empty", () => {
    expect(dropAction(source, BACKPACK, FULL)).toBeNull();
    expect(dropAction(source, GLOVES, FULL)).toEqual({ type: "buy", item: RED_GLOVES, target: "gloves" });
    expect(dropAction(source, GLOVES, { ...WEARING_WRAPS, backpackSize: 6 })).toBeNull();
  });
});

describe("dropAction for owned items", () => {
  it("equips from the backpack only into the matching slot", () => {
    const source = { origin: "backpack", item: RED_GLOVES } as const;
    expect(dropAction(source, GLOVES, INVENTORY)).toEqual({ type: "equip", item: RED_GLOVES });
    expect(dropAction(source, SHOES, INVENTORY)).toBeNull();
    expect(dropAction(source, BACKPACK, INVENTORY)).toBeNull();
  });

  it("unequips into the backpack when there is room", () => {
    const source = { origin: "slot", item: HAND_WRAPS } as const;
    expect(dropAction(source, BACKPACK, WEARING_WRAPS)).toEqual({ type: "unequip", item: HAND_WRAPS });
    expect(dropAction(source, BACKPACK, { ...WEARING_WRAPS, backpackSize: 6 })).toBeNull();
    expect(dropAction(source, GLOVES, WEARING_WRAPS)).toBeNull();
  });

  it("sells from the backpack and from a slot", () => {
    expect(dropAction({ origin: "backpack", item: RED_GLOVES }, SELL, FULL)).toEqual({ type: "sell", item: RED_GLOVES });
    expect(dropAction({ origin: "slot", item: HAND_WRAPS }, SELL, FULL)).toEqual({ type: "sell", item: HAND_WRAPS });
  });
});

describe("target keys", () => {
  it("round-trips every target and rejects unknown keys", () => {
    for (const target of [BACKPACK, SELL, GLOVES, SHOES]) expect(parseTargetKey(targetKey(target))).toEqual(target);
    expect(parseTargetKey("slot:hat")).toBeNull();
  });
});

describe("performDrop", () => {
  it("routes each action to its handler", () => {
    const handlers = { buy: vi.fn(), equip: vi.fn(), unequip: vi.fn(), sell: vi.fn() };
    performDrop({ type: "buy", item: RED_GLOVES, target: "gloves" }, handlers);
    performDrop({ type: "equip", item: RED_GLOVES }, handlers);
    performDrop({ type: "unequip", item: HAND_WRAPS }, handlers);
    performDrop({ type: "sell", item: HAND_WRAPS }, handlers);
    expect(handlers.buy).toHaveBeenCalledWith(RED_GLOVES, "gloves");
    expect(handlers.equip).toHaveBeenCalledWith(RED_GLOVES);
    expect(handlers.unequip).toHaveBeenCalledWith(HAND_WRAPS);
    expect(handlers.sell).toHaveBeenCalledWith(HAND_WRAPS);
  });
});
