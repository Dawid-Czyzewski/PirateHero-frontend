import { describe, expect, it } from "vitest";
import { BELT_WATCH, BOARD, boardResponse, boardWithActive, boardWithEnergy, claimResponse, FLYERS, ITEM_CLAIM } from "@/modules/quests/__fixtures__/quests";
import { clockLabel, durationLabel, parseQuestBoard, parseQuestClaim } from "@/modules/quests/quest";

const RESPONSE = boardResponse(BOARD);
const ITEM_OFFER = boardResponse({ ...BOARD, offers: [BELT_WATCH] }).offers[0];

describe("parseQuestBoard", () => {
  it("reads one offer of each profile with its cost, story and reward", () => {
    expect(parseQuestBoard(RESPONSE)).toEqual(BOARD);
  });

  it("reads the active quest with the speed up cost and the energy timer", () => {
    const board = boardWithActive(BELT_WATCH, 700);

    expect(parseQuestBoard(boardResponse(board))).toEqual(board);
  });

  it("reads energy that regenerates", () => {
    expect(parseQuestBoard(boardResponse(boardWithEnergy(12, 45)))?.energy).toEqual({ current: 12, max: 100, nextPointInSeconds: 45 });
  });

  it.each([
    ["not an object", "board"],
    ["offers missing", { ...RESPONSE, offers: null }],
    ["unknown profile", { ...RESPONSE, offers: [{ ...ITEM_OFFER, profile: "medals" }] }],
    ["unknown category", { ...RESPONSE, offers: [{ ...ITEM_OFFER, category: "cooking" }] }],
    ["unknown length", { ...RESPONSE, offers: [{ ...ITEM_OFFER, length: "forever" }] }],
    ["negative reward", { ...RESPONSE, offers: [{ ...ITEM_OFFER, xpReward: -1 }] }],
    ["broken item", { ...RESPONSE, offers: [{ ...ITEM_OFFER, itemReward: { slot: "gloves" } }] }],
    ["missing energy cost", { ...RESPONSE, offers: [{ ...ITEM_OFFER, energyCost: undefined }] }],
    ["missing description", { ...RESPONSE, offers: [{ ...ITEM_OFFER, description: null }] }],
    ["broken active quest", { ...RESPONSE, active: ITEM_OFFER }],
    ["missing energy", { ...RESPONSE, energy: undefined }],
    ["energy above the maximum", { ...RESPONSE, energy: { current: 101, max: 100, secondsToNextPoint: null } }],
  ])("rejects a board with %s", (_, body) => {
    expect(parseQuestBoard(body)).toBeNull();
  });
});

describe("parseQuestClaim", () => {
  it("reads the reward with the item and its backpack place, level change and next board", () => {
    expect(parseQuestClaim(claimResponse(ITEM_CLAIM))).toEqual(ITEM_CLAIM);
  });

  it("reads a reward without an item", () => {
    const claim = { ...ITEM_CLAIM, reward: { ...FLYERS.reward, backpackIndex: null } };

    expect(parseQuestClaim(claimResponse(claim))).toEqual(claim);
  });

  it("rejects a claim without the next board", () => {
    expect(parseQuestClaim({ ...claimResponse(ITEM_CLAIM), quests: undefined })).toBeNull();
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
