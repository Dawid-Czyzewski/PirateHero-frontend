import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { CharacterSheet } from "@/modules/character/characterSheet";
import { useLevelUpNotice } from "@/modules/character/hooks/useLevelUpNotice";

type Sheet = Pick<CharacterSheet, "level" | "maxHp" | "experience">;

const sheetAt = (level: number): Sheet => ({ level, maxHp: 10 + level * 5, experience: { current: 0, required: level * 100 } });

function renderNotice(level: number) {
  return renderHook(({ character }: { character: Sheet }) => useLevelUpNotice(character), { initialProps: { character: sheetAt(level) } });
}

describe("useLevelUpNotice", () => {
  it("stays silent after a fight without a level-up", () => {
    const { result } = renderNotice(2);

    act(() => result.current.announce({ before: 2, after: 2 }));

    expect(result.current.notice).toBeNull();
  });

  it("shows the notice once the refreshed sheet reaches the new level", () => {
    const { result, rerender } = renderNotice(2);

    act(() => result.current.announce({ before: 2, after: 3 }));
    expect(result.current.notice).toBeNull();

    rerender({ character: sheetAt(3) });

    expect(result.current.notice).toEqual({ from: 2, to: 3, maxHp: 25, nextThreshold: 300 });
  });

  it("shows one notice with the final level after several levels at once", () => {
    const { result } = renderNotice(5);

    act(() => result.current.announce({ before: 2, after: 5 }));

    expect(result.current.notice).toMatchObject({ from: 2, to: 5 });
  });

  it("hides the notice after it is dismissed", () => {
    const { result } = renderNotice(3);
    act(() => result.current.announce({ before: 2, after: 3 }));

    act(() => result.current.dismiss());

    expect(result.current.notice).toBeNull();
  });
});
