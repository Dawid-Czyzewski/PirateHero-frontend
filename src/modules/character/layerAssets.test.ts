import { describe, expect, it } from "vitest";
import { existsSync } from "node:fs";
import path from "node:path";
import { STATS } from "@/modules/character/characterSheet";
import {
  CURRENCY_ICON_SRC,
  DEFEAT_TITLE,
  LAYER_STACK,
  OCTAGON_HEADER,
  STAT_ICON_SRC,
  TRAINING_HEADER,
  VICTORY_TITLE,
  characterLayerSrc,
  itemIconSrc,
  itemImageSrc,
} from "@/modules/character/layerAssets";
import { variantCount } from "@/modules/character/appearance";
import { EQUIPMENT_SLOTS, ITEM_TIERS } from "@/modules/character/equipment";

describe("character image layers", () => {
  it("uses the fixed stack order for creator and profile", () => {
    expect(LAYER_STACK).toEqual(["skin", "tattoo", "beard", "face", "hair"]);
  });

  it("covers every appearance variant with a file mapping", () => {
    expect(characterLayerSrc("skin", variantCount("skin") - 1)).toBe("/character/cialo-5.webp");
    expect(characterLayerSrc("face", variantCount("face") - 1)).toBe("/character/twarz-8.webp");
    expect(characterLayerSrc("hair", 0)).toBe("/character/wlosy-1.webp");
  });
});

describe("game icons", () => {
  const publicFile = (src: string) => path.join(process.cwd(), "public", src);

  it("maps every stat and HP to its own PNG", () => {
    expect(Object.keys(STAT_ICON_SRC).sort()).toEqual([...STATS.map(({ key }) => key), "hp"].sort());
    expect(new Set(Object.values(STAT_ICON_SRC)).size).toBe(Object.keys(STAT_ICON_SRC).length);
    expect(STAT_ICON_SRC.strength).toBe("/icons/ikona-sila.png");
  });

  it("points screen titles at files that exist", () => {
    for (const { src } of [TRAINING_HEADER, OCTAGON_HEADER, VICTORY_TITLE, DEFEAT_TITLE]) {
      expect(existsSync(publicFile(src)), src).toBe(true);
    }
  });

  it("points stat and currency icons at files that exist", () => {
    for (const src of [...Object.values(STAT_ICON_SRC), ...Object.values(CURRENCY_ICON_SRC)]) {
      expect(existsSync(publicFile(src)), src).toBe(true);
    }
  });
});

describe("item icons", () => {
  const allItemIcons = EQUIPMENT_SLOTS.flatMap(({ slot }) => ITEM_TIERS.map((tier) => itemIconSrc(slot, tier)));

  it("maps a slot and quality tier to its icon file", () => {
    expect(itemIconSrc("gloves", 1)).toBe("/icons/items/item-rekawice-1.png");
    expect(itemIconSrc("shorts", 2)).toBe("/icons/items/item-spodenki-2.png");
    expect(itemIconSrc("shoes", 3)).toBe("/icons/items/item-buty-3.png");
    expect(itemIconSrc("accessory", 3)).toBe("/icons/items/item-dodatek-3.png");
  });

  it("gives each of the twelve slot and tier pairs its own icon", () => {
    expect(allItemIcons).toHaveLength(12);
    expect(new Set(allItemIcons).size).toBe(12);
  });

  it("finds the icon of an item from its slot and tier", () => {
    expect(itemImageSrc({ slot: "shorts", tier: 3 })).toBe("/icons/items/item-spodenki-3.png");
  });

  it("points every item icon at a file that exists", () => {
    for (const src of allItemIcons) {
      expect(existsSync(path.join(process.cwd(), "public", src)), src).toBe(true);
    }
  });
});
