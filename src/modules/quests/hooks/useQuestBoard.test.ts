import { act, renderHook, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { BOARD, boardWithActive, NEXT_BOARD, SPARRING } from "@/modules/quests/__fixtures__/quests";
import { useQuestBoard } from "@/modules/quests/hooks/useQuestBoard";
import { claimQuest, fetchQuestBoard, QUEST_MESSAGES, questFailure, rerollQuests, startQuest } from "@/modules/quests/questApi";

vi.mock("@/modules/quests/questApi", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/modules/quests/questApi")>()),
  fetchQuestBoard: vi.fn(),
  startQuest: vi.fn(),
  claimQuest: vi.fn(),
  rerollQuests: vi.fn(),
}));

const fetchMock = vi.mocked(fetchQuestBoard);
const startMock = vi.mocked(startQuest);
const claimMock = vi.mocked(claimQuest);
const rerollMock = vi.mocked(rerollQuests);

const onUnauthenticated = vi.fn();
const onWalletChanged = vi.fn();

async function loadedBoard() {
  const view = renderHook(() => useQuestBoard({ onUnauthenticated, onWalletChanged }));
  await waitFor(() => expect(view.result.current.state.kind).toBe("loaded"));
  return view.result;
}

function boardOf(state: ReturnType<typeof useQuestBoard>["state"]) {
  return state.kind === "loaded" ? state.snapshot.board : null;
}

describe("useQuestBoard", () => {
  beforeEach(() => {
    fetchMock.mockResolvedValue({ kind: "loaded", board: BOARD });
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it("loads the offers", async () => {
    const result = await loadedBoard();

    expect(boardOf(result.current.state)).toEqual(BOARD);
    expect(result.current.state.kind === "loaded" && result.current.state.snapshot.timer).toBeNull();
  });

  it.each(["missing", "unavailable", "unauthenticated"] as const)("reports a %s board", async (kind) => {
    fetchMock.mockResolvedValue({ kind });
    const { result } = renderHook(() => useQuestBoard({ onUnauthenticated, onWalletChanged }));

    await waitFor(() => expect(result.current.state).toEqual({ kind }));
  });

  it("starts a quest and runs its timer from the server time", async () => {
    const active = boardWithActive(SPARRING, 600);
    startMock.mockResolvedValue({ kind: "updated", board: active });
    const result = await loadedBoard();

    await act(async () => {
      await result.current.start(SPARRING.id);
    });

    expect(startMock).toHaveBeenCalledWith(SPARRING.id);
    expect(boardOf(result.current.state)).toEqual(active);
    const timer = result.current.state.kind === "loaded" ? result.current.state.snapshot.timer : null;
    expect(timer && timer.deadline - timer.receivedAt).toBe(600_000);
    expect(result.current.pending).toBeNull();
  });

  it("shows which offer is being sent", async () => {
    startMock.mockReturnValue(new Promise(() => undefined));
    const result = await loadedBoard();

    act(() => {
      void result.current.start(SPARRING.id);
    });

    expect(result.current.pending).toEqual({ kind: "start", offerId: SPARRING.id });
  });

  it("claims the reward, shows the next offers and refreshes the wallet", async () => {
    const claim = { reward: { experience: 6, onions: 4 }, level: { before: 1, after: 2 }, board: NEXT_BOARD };
    claimMock.mockResolvedValue({ kind: "claimed", claim });
    const result = await loadedBoard();

    await act(async () => {
      await result.current.claim();
    });

    expect(result.current.claimed).toEqual(claim);
    expect(boardOf(result.current.state)).toEqual(NEXT_BOARD);
    expect(onWalletChanged).toHaveBeenCalledTimes(1);

    act(() => {
      result.current.dismissClaim();
    });
    expect(result.current.claimed).toBeNull();
  });

  it("rolls new offers and refreshes the wallet", async () => {
    rerollMock.mockResolvedValue({ kind: "updated", board: NEXT_BOARD });
    const result = await loadedBoard();

    await act(async () => {
      await result.current.reroll();
    });

    expect(boardOf(result.current.state)).toEqual(NEXT_BOARD);
    expect(onWalletChanged).toHaveBeenCalledTimes(1);
  });

  it("explains a refused claim and reloads the board", async () => {
    claimMock.mockResolvedValue(questFailure("quest_in_progress"));
    const result = await loadedBoard();

    await act(async () => {
      await result.current.claim();
    });

    expect(result.current.notice?.text).toBe(QUEST_MESSAGES.quest_in_progress);
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));
  });

  it("refreshes the wallet when gold teeth run out", async () => {
    rerollMock.mockResolvedValue(questFailure("not_enough_gold_teeth"));
    const result = await loadedBoard();

    await act(async () => {
      await result.current.reroll();
    });

    expect(result.current.notice?.text).toBe(QUEST_MESSAGES.not_enough_gold_teeth);
    expect(onWalletChanged).toHaveBeenCalledTimes(1);
    expect(boardOf(result.current.state)).toEqual(BOARD);
  });

  it("sends an expired session to the login page", async () => {
    startMock.mockResolvedValue({ kind: "unauthenticated" });
    const result = await loadedBoard();

    await act(async () => {
      await result.current.start(SPARRING.id);
    });

    expect(onUnauthenticated).toHaveBeenCalledTimes(1);
  });
});
