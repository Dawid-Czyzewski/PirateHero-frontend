import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { BOARD, boardWithEnergy } from "@/modules/quests/__fixtures__/quests";
import { useQuestEnergy } from "@/modules/quests/hooks/useQuestEnergy";
import { snapshotOf } from "@/modules/quests/questStatus";

const START = new Date("2026-12-14T12:00:00Z").getTime();

describe("useQuestEnergy", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(START);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("has no energy before the board loads", () => {
    const { result } = renderHook(() => useQuestEnergy(null, vi.fn()));

    expect(result.current).toBeNull();
  });

  it("does not count when the energy is full", () => {
    const onRegenerated = vi.fn();
    const snapshot = snapshotOf(BOARD, START);
    const { result } = renderHook(() => useQuestEnergy(snapshot, onRegenerated));

    act(() => {
      vi.advanceTimersByTime(600_000);
    });

    expect(result.current).toEqual(BOARD.energy);
    expect(onRegenerated).not.toHaveBeenCalled();
  });

  it("counts down to the next point and asks for it once", () => {
    const onRegenerated = vi.fn();
    const snapshot = snapshotOf(boardWithEnergy(80, 5), START);
    const { result } = renderHook(() => useQuestEnergy(snapshot, onRegenerated));

    act(() => {
      vi.advanceTimersByTime(3000);
    });
    expect(result.current).toEqual({ current: 80, max: 100, nextPointInSeconds: 2 });
    expect(onRegenerated).not.toHaveBeenCalled();

    act(() => {
      vi.advanceTimersByTime(10_000);
    });
    expect(result.current?.nextPointInSeconds).toBe(0);
    expect(onRegenerated).toHaveBeenCalledTimes(1);
  });

  it("starts the next countdown from the refreshed board", () => {
    const onRegenerated = vi.fn();
    const { result, rerender } = renderHook(({ snapshot }) => useQuestEnergy(snapshot, onRegenerated), {
      initialProps: { snapshot: snapshotOf(boardWithEnergy(80, 5), START) },
    });
    act(() => {
      vi.advanceTimersByTime(5000);
    });

    rerender({ snapshot: snapshotOf(boardWithEnergy(81, 300), Date.now()) });

    expect(result.current).toEqual({ current: 81, max: 100, nextPointInSeconds: 300 });
    expect(onRegenerated).toHaveBeenCalledTimes(1);
  });
});
