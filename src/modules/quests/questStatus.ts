import type { ActiveQuest, QuestBoard } from "@/modules/quests/quest";

export type QuestTimer = { deadline: number; receivedAt: number };

export type QuestSnapshot = { board: QuestBoard; timer: QuestTimer | null };

export type QuestPhase = "offers" | "active" | "ready";

export const START_BLOCKED_BY_ACTIVE = "Najpierw dokończ i odbierz aktywne zlecenie.";

export const REROLL_BLOCKED_BY_ACTIVE = "Nowe zlecenia wylosujesz po odebraniu aktywnego.";

export const REROLL_BLOCKED_BY_TEETH = "Brak Złotych Zębów na nowe zlecenia.";

const MS_PER_SECOND = 1000;

export function snapshotOf(board: QuestBoard, receivedAt: number): QuestSnapshot {
  const timer = board.active ? { deadline: receivedAt + board.active.remainingSeconds * MS_PER_SECOND, receivedAt } : null;
  return { board, timer };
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

export function startBlockedReason(phase: QuestPhase): string | null {
  return phase === "offers" ? null : START_BLOCKED_BY_ACTIVE;
}

export function rerollBlockedReason(board: QuestBoard, goldTeeth: number): string | null {
  if (board.active || !board.canReroll) return REROLL_BLOCKED_BY_ACTIVE;
  return goldTeeth < board.rerollCost ? REROLL_BLOCKED_BY_TEETH : null;
}
