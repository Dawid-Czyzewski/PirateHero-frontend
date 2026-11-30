import { describe, expect, it } from "vitest";
import { levelUpFrom, levelUpNotice, mergeLevelUps } from "@/modules/character/levelUp";

const LEVEL_3 = { level: 3, maxHp: 25, experience: { current: 5, required: 300 } };

describe("levelUp", () => {
  it("ignores a fight that kept the level", () => {
    expect(levelUpFrom({ before: 2, after: 2 })).toBeNull();
  });

  it("captures the jump from the old to the new level", () => {
    expect(levelUpFrom({ before: 1, after: 3 })).toEqual({ from: 1, to: 3 });
  });

  it("merges consecutive level-ups into one spanning both", () => {
    expect(mergeLevelUps({ from: 1, to: 2 }, { from: 2, to: 3 })).toEqual({ from: 1, to: 3 });
    expect(mergeLevelUps(null, { from: 4, to: 5 })).toEqual({ from: 4, to: 5 });
  });

  it("waits until the character sheet already shows the new level", () => {
    expect(levelUpNotice({ from: 3, to: 4 }, LEVEL_3)).toBeNull();
  });

  it("describes the new level with max HP and next threshold from the sheet", () => {
    expect(levelUpNotice({ from: 1, to: 3 }, LEVEL_3)).toEqual({ from: 1, to: 3, maxHp: 25, nextThreshold: 300 });
  });
});
