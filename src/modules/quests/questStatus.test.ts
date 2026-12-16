import { describe, expect, it } from "vitest";
import { EMPTY_BACKPACK } from "@/modules/character/backpack";
import { activeQuest, BELT_WATCH, BOARD, boardWithActive, boardWithEnergy, FLYERS, QUEST_GLOVES, SPARRING } from "@/modules/quests/__fixtures__/quests";
import {
  CLAIM_BLOCKED_BY_BACKPACK,
  claimBlockedReason,
  ENERGY_MISSING,
  ENERGY_WAIT_PREFIX,
  questPhase,
  questProgress,
  secondsUntil,
  snapshotOf,
  SPEED_UP_BLOCKED_BY_TEETH,
  speedUpBlockedReason,
  speedUpCost,
  START_BLOCKED_BY_ACTIVE,
  START_BLOCKED_BY_CLAIM,
  START_BLOCKED_BY_THIS,
  startBlockedReason,
} from "@/modules/quests/questStatus";

const RECEIVED_AT = 1_000_000;

describe("quest timer", () => {
  it("has no timer without an active quest", () => {
    expect(snapshotOf(BOARD, RECEIVED_AT)).toEqual({ board: BOARD, timer: null, energyTimer: null });
  });

  it("sets the deadline from the seconds the server reports", () => {
    expect(snapshotOf(boardWithActive(SPARRING, 300), RECEIVED_AT).timer).toEqual({ deadline: RECEIVED_AT + 300_000, receivedAt: RECEIVED_AT });
  });

  it("sets the energy deadline from the seconds to the next point", () => {
    expect(snapshotOf(boardWithEnergy(80, 45), RECEIVED_AT).energyTimer).toEqual({ deadline: RECEIVED_AT + 45_000, receivedAt: RECEIVED_AT });
  });

  it("counts the seconds left from the deadline and never below zero", () => {
    const timer = { deadline: RECEIVED_AT + 300_000, receivedAt: RECEIVED_AT };

    expect(secondsUntil(timer, RECEIVED_AT)).toBe(300);
    expect(secondsUntil(timer, RECEIVED_AT + 299_500)).toBe(1);
    expect(secondsUntil(timer, RECEIVED_AT + 900_000)).toBe(0);
  });

  it("ignores a clock that lags behind the moment the board arrived", () => {
    expect(secondsUntil({ deadline: RECEIVED_AT + 60_000, receivedAt: RECEIVED_AT }, RECEIVED_AT - 3_600_000)).toBe(60);
  });
});

describe("quest phase", () => {
  it("moves from offers through an active quest to a quest ready to claim", () => {
    expect(questPhase(BOARD, null)).toBe("offers");
    expect(questPhase(boardWithActive(FLYERS, 120), 120)).toBe("active");
    expect(questPhase(boardWithActive(FLYERS, 120), 1)).toBe("active");
    expect(questPhase(boardWithActive(FLYERS, 120), 0)).toBe("ready");
  });

  it("trusts the server when it says the quest is claimable", () => {
    expect(questPhase(boardWithActive(FLYERS, 0), null)).toBe("ready");
  });

  it("fills the progress bar as time passes", () => {
    const active = activeQuest(SPARRING, 600);

    expect(questProgress(active, 900)).toBe(0);
    expect(questProgress(active, 225)).toBe(75);
    expect(questProgress(active, 0)).toBe(100);
  });
});

describe("starting", () => {
  const { energy: full } = BOARD;

  it("is open with enough energy and no active quest", () => {
    expect(startBlockedReason(BELT_WATCH, null, "offers", full)).toBeNull();
    expect(startBlockedReason(BELT_WATCH, null, "offers", boardWithEnergy(20, 60).energy)).toBeNull();
  });

  it("tells when the energy for the quest will be back", () => {
    const { energy } = boardWithEnergy(18, 60);

    expect(startBlockedReason(FLYERS, null, "offers", energy)).toBeNull();
    expect(startBlockedReason(BELT_WATCH, null, "offers", energy)).toBe(`${ENERGY_WAIT_PREFIX} 6:00`);
  });

  it("still explains missing energy without a timer", () => {
    expect(startBlockedReason(FLYERS, null, "offers", { current: 0, max: 100, nextPointInSeconds: null })).toBe(ENERGY_MISSING);
  });

  it("waits for the active quest and points at the one in progress", () => {
    const active = activeQuest(SPARRING, 900);

    expect(startBlockedReason(FLYERS, active, "active", full)).toBe(START_BLOCKED_BY_ACTIVE);
    expect(startBlockedReason(SPARRING, active, "active", full)).toBe(START_BLOCKED_BY_THIS);
    expect(startBlockedReason(SPARRING, active, "ready", full)).toBe(START_BLOCKED_BY_CLAIM);
  });
});

describe("speeding up", () => {
  it.each([
    [1800, 3],
    [1201, 3],
    [1200, 2],
    [601, 2],
    [600, 1],
    [1, 1],
    [0, 0],
  ])("with %i seconds left costs %i gold teeth", (seconds, cost) => {
    expect(speedUpCost(seconds)).toBe(cost);
  });

  it("needs enough gold teeth", () => {
    expect(speedUpBlockedReason(3, 3)).toBeNull();
    expect(speedUpBlockedReason(3, 2)).toBe(SPEED_UP_BLOCKED_BY_TEETH);
  });
});

describe("claiming", () => {
  const fullBackpack = EMPTY_BACKPACK.map(() => QUEST_GLOVES);

  it("needs a free backpack place only for an item", () => {
    expect(claimBlockedReason(activeQuest(BELT_WATCH, 0), EMPTY_BACKPACK)).toBeNull();
    expect(claimBlockedReason(activeQuest(BELT_WATCH, 0), fullBackpack)).toBe(CLAIM_BLOCKED_BY_BACKPACK);
    expect(claimBlockedReason(activeQuest(FLYERS, 0), fullBackpack)).toBeNull();
  });
});
