import { describe, expect, it } from "vitest";
import { BOARD, boardWithActive, SPARRING } from "@/modules/quests/__fixtures__/quests";
import { clockLabel, durationLabel, parseQuestBoard, parseQuestClaim } from "@/modules/quests/quest";

describe("parseQuestBoard", () => {
  it("reads offers and the board settings", () => {
    expect(parseQuestBoard({ ...BOARD, categories: ["promotion", "security", "training", "media"] })).toEqual(BOARD);
  });

  it("reads the active quest", () => {
    const board = boardWithActive(SPARRING, 300);

    expect(parseQuestBoard(board)).toEqual(board);
  });

  it.each([
    ["not an object", "board"],
    ["offers missing", { ...BOARD, offers: null }],
    ["unknown category", { ...BOARD, offers: [{ ...SPARRING, category: "cooking" }] }],
    ["unknown length", { ...BOARD, offers: [{ ...SPARRING, length: "forever" }] }],
    ["negative reward", { ...BOARD, offers: [{ ...SPARRING, reward: { experience: -1, onions: 1 } }] }],
    ["broken active quest", { ...BOARD, active: { ...SPARRING } }],
    ["missing reroll cost", { ...BOARD, rerollCost: undefined }],
  ])("rejects a board with %s", (_, body) => {
    expect(parseQuestBoard(body)).toBeNull();
  });
});

describe("parseQuestClaim", () => {
  it("reads the reward, level change and next board", () => {
    expect(parseQuestClaim({ reward: { experience: 6, onions: 4 }, level: { before: 1, after: 2 }, quests: BOARD })).toEqual({
      reward: { experience: 6, onions: 4 },
      level: { before: 1, after: 2 },
      board: BOARD,
    });
  });

  it("rejects a claim without the next board", () => {
    expect(parseQuestClaim({ reward: { experience: 6, onions: 4 }, level: { before: 1, after: 1 } })).toBeNull();
  });
});

describe("labels", () => {
  it.each([
    [45, "45 s"],
    [120, "2 min"],
    [90, "1 min 30 s"],
    [3600, "1 h"],
    [5400, "1 h 30 min"],
  ])("describes %i seconds of work", (seconds, label) => {
    expect(durationLabel(seconds)).toBe(label);
  });

  it.each([
    [0, "00:00"],
    [65, "01:05"],
    [1800, "30:00"],
    [3725, "1:02:05"],
  ])("shows %i seconds on the clock", (seconds, label) => {
    expect(clockLabel(seconds)).toBe(label);
  });
});
