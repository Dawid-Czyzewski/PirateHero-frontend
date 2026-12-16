import { isBackpackFull, type Backpack } from "@/modules/character/backpack";
import { waitHint, type RegenPool } from "@/modules/character/regenPool";
import type { ActiveQuest, QuestBoard, QuestOffer } from "@/modules/quests/quest";

export type QuestTimer = { deadline: number; receivedAt: number };

export type QuestSnapshot = { board: QuestBoard; timer: QuestTimer | null; energyTimer: QuestTimer | null };

export type QuestPhase = "offers" | "active" | "ready";

export const QUEST_ENERGY_SECONDS_PER_POINT = 300;

export const SPEED_UP_SECONDS_PER_GOLD_TOOTH = 600;

export const START_BLOCKED_BY_ACTIVE = "Najpierw dokończ i odbierz aktywną misję.";

export const START_BLOCKED_BY_THIS = "Ta misja jest w toku.";

export const START_BLOCKED_BY_CLAIM = "Ta misja czeka na odbiór.";

export const ENERGY_WAIT_PREFIX = "Za mało energii. Start możliwy za";

export const ENERGY_MISSING = "Za mało energii misji.";

export const SPEED_UP_BLOCKED_BY_TEETH = "Masz za mało Złotych Zębów.";

export const CLAIM_BLOCKED_BY_BACKPACK = "Plecak jest pełny. Zrób miejsce na przedmiot z misji, nagroda poczeka.";

const MS_PER_SECOND = 1000;

function timerOf(seconds: number | null, receivedAt: number): QuestTimer | null {
  return seconds === null ? null : { deadline: receivedAt + seconds * MS_PER_SECOND, receivedAt };
}

export function snapshotOf(board: QuestBoard, receivedAt: number): QuestSnapshot {
  return {
    board,
    timer: timerOf(board.active?.remainingSeconds ?? null, receivedAt),
    energyTimer: timerOf(board.energy.nextPointInSeconds, receivedAt),
  };
}

export function secondsUntil(timer: QuestTimer, now: number): number {
  return Math.max(0, Math.ceil((timer.deadline - Math.max(now, timer.receivedAt)) / MS_PER_SECOND));
}

export function questPhase(board: QuestBoard, secondsLeft: number | null): QuestPhase {
  if (!board.active) return "offers";
  return secondsLeft === 0 || board.active.claimable ? "ready" : "active";
}

export function questProgress(active: ActiveQuest, secondsLeft: number): number {
  if (active.durationSeconds === 0) return 100;
  const done = active.durationSeconds - Math.min(secondsLeft, active.durationSeconds);
  return Math.round((done / active.durationSeconds) * 100);
}

function energyBlockedReason(offer: QuestOffer, energy: RegenPool): string | null {
  if (energy.current >= offer.energyCost) return null;
  return waitHint(energy, offer.energyCost, QUEST_ENERGY_SECONDS_PER_POINT, ENERGY_WAIT_PREFIX) ?? ENERGY_MISSING;
}

export function startBlockedReason(offer: QuestOffer, active: ActiveQuest | null, phase: QuestPhase, energy: RegenPool): string | null {
  if (!active) return energyBlockedReason(offer, energy);
  if (active.id !== offer.id) return START_BLOCKED_BY_ACTIVE;
  return phase === "ready" ? START_BLOCKED_BY_CLAIM : START_BLOCKED_BY_THIS;
}

export function speedUpCost(secondsLeft: number): number {
  return Math.ceil(secondsLeft / SPEED_UP_SECONDS_PER_GOLD_TOOTH);
}

export function speedUpBlockedReason(cost: number, goldTeeth: number): string | null {
  return goldTeeth < cost ? SPEED_UP_BLOCKED_BY_TEETH : null;
}

export function claimBlockedReason(active: ActiveQuest, backpack: Backpack): string | null {
  return active.reward.item && isBackpackFull(backpack) ? CLAIM_BLOCKED_BY_BACKPACK : null;
}
