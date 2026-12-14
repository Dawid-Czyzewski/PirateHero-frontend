import { describe, expect, it } from "vitest";
import { activeQuest, BOARD, boardWithActive, FLYERS, SPARRING } from "@/modules/quests/__fixtures__/quests";
import {
  questPhase,
  questProgress,
  REROLL_BLOCKED_BY_ACTIVE,
  REROLL_BLOCKED_BY_TEETH,
  rerollBlockedReason,
  secondsUntil,
  snapshotOf,
  START_BLOCKED_BY_ACTIVE,
  startBlockedReason,
} from "@/modules/quests/questStatus";

const RECEIVED_AT = 1_000_000;

describe("quest timer", () => {
  it("has no timer without an active quest", () => {
    expect(snapshotOf(BOARD, RECEIVED_AT)).toEqual({ board: BOARD, timer: null });
  });

  it("sets the deadline from the seconds the server reports", () => {
    expect(snapshotOf(boardWithActive(SPARRING, 300), RECEIVED_AT).timer).toEqual({ deadline: RECEIVED_AT + 300_000, receivedAt: RECEIVED_AT });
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

    expect(questProgress(active, 600)).toBe(0);
    expect(questProgress(active, 150)).toBe(75);
    expect(questProgress(active, 0)).toBe(100);
  });
});

describe("blocked actions", () => {
  it("lets the player send a quest only with nothing in progress", () => {
    expect(startBlockedReason("offers")).toBeNull();
    expect(startBlockedReason("active")).toBe(START_BLOCKED_BY_ACTIVE);
    expect(startBlockedReason("ready")).toBe(START_BLOCKED_BY_ACTIVE);
  });

  it("allows new quests only without an active quest and with a gold tooth", () => {
    expect(rerollBlockedReason(BOARD, 1)).toBeNull();
    expect(rerollBlockedReason(BOARD, 0)).toBe(REROLL_BLOCKED_BY_TEETH);
    expect(rerollBlockedReason(boardWithActive(FLYERS, 60), 10)).toBe(REROLL_BLOCKED_BY_ACTIVE);
  });
});
