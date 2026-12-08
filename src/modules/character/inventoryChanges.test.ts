import { describe, expect, it } from "vitest";
import type { CharacterSheet } from "@/modules/character/characterSheet";
import { buying, equipping, moving, selling, unequipping } from "@/modules/character/inventoryChanges";
import { EMPTY_EQUIPMENT } from "@/modules/character/item";
import { GOLD_CHAIN, HAND_WRAPS, OLD_SNEAKERS, RED_GLOVES } from "@/modules/shop/__fixtures__/shop";
import { backpackOf } from "@/test/backpack";

const ZERO = { strength: 0, endurance: 0, technique: 0, charisma: 0 };

const PLAYER: CharacterSheet = {
  id: "c1",
  nick: "Cebulak",
  level: 2,
  maxHp: 20,
  experience: { current: 0, required: 200 },
  stats: { strength: 1, endurance: 1, technique: 1, charisma: 1 },
  bonuses: ZERO,
  stamina: { current: 100, max: 100, nextPointInSeconds: null },
  fightPoints: { current: 10, max: 10, nextPointInSeconds: null },
  wallet: { onions: 100, goldTeeth: 10, reach: 0, medals: 0 },
  appearance: { face: 0, hair: 0, beard: 0, skin: 0, tattoo: 0 },
  equipment: EMPTY_EQUIPMENT,
  backpack: backpackOf(),
};

const WEARING_WRAPS: CharacterSheet = { ...PLAYER, equipment: { ...EMPTY_EQUIPMENT, gloves: HAND_WRAPS }, bonuses: { ...ZERO, strength: 1 } };

describe("buying", () => {
  it("puts the item in the chosen place, else the first free one, and pays", () => {
    const first = buying(HAND_WRAPS, { type: "backpack", index: 3 })(PLAYER);
    const second = buying(OLD_SNEAKERS, { type: "backpack" })(first);

    expect(second.backpack).toEqual(backpackOf(OLD_SNEAKERS, null, null, HAND_WRAPS));
    expect(second.wallet.onions).toBe(100 - 30 - 30);
  });

  it("changes nothing for a taken place or a price above the wallet", () => {
    const owner = { ...PLAYER, backpack: backpackOf(GOLD_CHAIN) };
    expect(buying(HAND_WRAPS, { type: "backpack", index: 0 })(owner)).toBe(owner);
    expect(buying(GOLD_CHAIN, { type: "backpack" })(PLAYER)).toBe(PLAYER);
  });

  it("wears the item, sends the worn one to the first free place and recounts the bonuses", () => {
    const after = buying(RED_GLOVES, { type: "slot", slot: "gloves" })({ ...WEARING_WRAPS, backpack: backpackOf(OLD_SNEAKERS) });

    expect(after.equipment.gloves).toEqual(RED_GLOVES);
    expect(after.backpack).toEqual(backpackOf(OLD_SNEAKERS, HAND_WRAPS));
    expect(after.bonuses.strength).toBe(2);
  });
});

describe("equipping and unequipping", () => {
  it("sends the worn item back to the place of the equipped one", () => {
    const after = equipping(2)({ ...WEARING_WRAPS, backpack: backpackOf(OLD_SNEAKERS, null, RED_GLOVES) });

    expect(after.equipment.gloves).toEqual(RED_GLOVES);
    expect(after.backpack).toEqual(backpackOf(OLD_SNEAKERS, null, HAND_WRAPS));
  });

  it("takes off into the chosen place or swaps with an item of the same slot", () => {
    expect(unequipping("gloves", 4)(WEARING_WRAPS).backpack).toEqual(backpackOf(null, null, null, null, HAND_WRAPS));
    expect(unequipping("gloves", 4)(WEARING_WRAPS).bonuses.strength).toBe(0);

    const swapped = unequipping("gloves", 1)({ ...WEARING_WRAPS, backpack: backpackOf(null, RED_GLOVES) });
    expect(swapped.equipment.gloves).toEqual(RED_GLOVES);
    expect(swapped.backpack).toEqual(backpackOf(null, HAND_WRAPS));
  });

  it("changes nothing onto an item of another slot", () => {
    const blocked = { ...WEARING_WRAPS, backpack: backpackOf(OLD_SNEAKERS) };
    expect(unequipping("gloves", 0)(blocked)).toBe(blocked);
  });

  it("recounts max HP from endurance and level", () => {
    const shorts = { ...HAND_WRAPS, id: "1-9", slot: "shorts" as const, bonus: { stat: "endurance" as const, value: 3 } };
    expect(equipping(0)({ ...PLAYER, backpack: backpackOf(shorts) }).maxHp).toBe((1 + 3) * 10 + 2 * 5);
  });
});

describe("moving and selling", () => {
  it("moves to an empty place and swaps with a taken one", () => {
    const owner = { ...PLAYER, backpack: backpackOf(HAND_WRAPS, OLD_SNEAKERS) };
    expect(moving(0, 5)(owner).backpack).toEqual(backpackOf(null, OLD_SNEAKERS, null, null, null, HAND_WRAPS));
    expect(moving(0, 1)(owner).backpack).toEqual(backpackOf(OLD_SNEAKERS, HAND_WRAPS));
    expect(moving(2, 1)(owner)).toBe(owner);
  });

  it("sells from a place without shifting the others and from a slot", () => {
    const owner = { ...WEARING_WRAPS, backpack: backpackOf(OLD_SNEAKERS, RED_GLOVES, GOLD_CHAIN) };

    const fromPlace = selling({ type: "backpack", index: 1 })(owner);
    expect(fromPlace.backpack).toEqual(backpackOf(OLD_SNEAKERS, null, GOLD_CHAIN));
    expect(fromPlace.wallet.onions).toBe(100 + RED_GLOVES.sellPrice);

    const fromSlot = selling({ type: "slot", slot: "gloves" })(owner);
    expect(fromSlot.equipment.gloves).toBeNull();
    expect(fromSlot.bonuses.strength).toBe(0);
  });
});
