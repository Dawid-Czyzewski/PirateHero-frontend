import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { DUEL_WITH_KOSA, KOSA } from "@/modules/combat/__fixtures__/combat";
import { startDuel, type DuelResult } from "@/modules/combat/duel";
import { useDuel } from "@/modules/combat/hooks/useDuel";

const replace = vi.fn();
const router = { replace };

vi.mock("next/navigation", () => ({ useRouter: () => router }));
vi.mock("@/modules/combat/duel", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/modules/combat/duel")>()),
  startDuel: vi.fn(),
}));

const duelMock = vi.mocked(startDuel);

async function duelWith(result: DuelResult) {
  duelMock.mockResolvedValue(result);
  const view = renderHook(() => useDuel());
  await act(async () => {
    view.result.current.start(KOSA.id);
  });
  return view.result;
}

describe("useDuel", () => {
  afterEach(() => {
    vi.clearAllMocks();
  });

  it("is pending until the server answers", () => {
    duelMock.mockReturnValue(new Promise(() => undefined));
    const { result } = renderHook(() => useDuel());

    act(() => {
      result.current.start(KOSA.id);
    });

    expect(result.current.state).toEqual({ kind: "pending", opponentId: KOSA.id });
  });

  it("keeps the fight", async () => {
    const result = await duelWith({ kind: "fought", fight: DUEL_WITH_KOSA });

    expect(result.current.state).toEqual({ kind: "done", fight: DUEL_WITH_KOSA });
  });

  it("keeps the reason and message when fight points run out", async () => {
    const result = await duelWith({ kind: "failure", reason: "no-fight-points", message: "Za mało punktów walki: potrzeba 1, masz 0." });

    expect(result.current.state).toEqual({ kind: "failed", reason: "no-fight-points", message: "Za mało punktów walki: potrzeba 1, masz 0." });
  });

  it("sends an expired session to the login page", async () => {
    await duelWith({ kind: "unauthenticated" });

    expect(replace).toHaveBeenCalledWith("/login");
  });

  it("goes back to idle on reset", async () => {
    const result = await duelWith({ kind: "fought", fight: DUEL_WITH_KOSA });

    act(() => result.current.reset());

    expect(result.current.state).toEqual({ kind: "idle" });
  });
});
