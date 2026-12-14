import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useQuestCountdown } from "@/modules/quests/hooks/useQuestCountdown";
import type { QuestTimer } from "@/modules/quests/questStatus";

const START = new Date("2026-12-14T12:00:00Z").getTime();

function timerFor(seconds: number): QuestTimer {
  return { deadline: START + seconds * 1000, receivedAt: START };
}

describe("useQuestCountdown", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(START);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("has nothing to count without an active quest", () => {
    const { result } = renderHook(() => useQuestCountdown(null));

    expect(result.current).toBeNull();
  });

  it("ticks every second from the server deadline", () => {
    const { result } = renderHook(() => useQuestCountdown(timerFor(120)));
    expect(result.current).toBe(120);

    act(() => {
      vi.advanceTimersByTime(3000);
    });

    expect(result.current).toBe(117);
  });

  it("stops at zero", () => {
    const { result } = renderHook(() => useQuestCountdown(timerFor(2)));

    act(() => {
      vi.advanceTimersByTime(10_000);
    });

    expect(result.current).toBe(0);
    expect(vi.getTimerCount()).toBe(0);
  });

  it("catches up after the tab slept without ticking", () => {
    const { result } = renderHook(() => useQuestCountdown(timerFor(600)));

    act(() => {
      vi.setSystemTime(START + 400_000);
      document.dispatchEvent(new Event("visibilitychange"));
    });

    expect(result.current).toBe(200);
  });

  it("restarts from a new deadline", () => {
    const { result, rerender } = renderHook(({ timer }) => useQuestCountdown(timer), { initialProps: { timer: timerFor(30) } });

    act(() => {
      vi.advanceTimersByTime(30_000);
    });
    expect(result.current).toBe(0);

    const next = { deadline: Date.now() + 600_000, receivedAt: Date.now() };
    rerender({ timer: next });

    expect(result.current).toBe(600);
  });
});
