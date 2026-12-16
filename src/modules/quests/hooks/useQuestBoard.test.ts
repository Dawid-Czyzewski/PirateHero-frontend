import { act, renderHook, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { BOARD, boardWithActive, boardWithEnergy, ITEM_CLAIM, NEXT_BOARD, SPARRING } from "@/modules/quests/__fixtures__/quests";
import { useQuestBoard } from "@/modules/quests/hooks/useQuestBoard";
import { claimQuest, fetchQuestBoard, QUEST_MESSAGES, questFailure, speedUpQuest, startQuest } from "@/modules/quests/questApi";

vi.mock("@/modules/quests/questApi", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/modules/quests/questApi")>()),
  fetchQuestBoard: vi.fn(),
  startQuest: vi.fn(),
  claimQuest: vi.fn(),
  speedUpQuest: vi.fn(),
}));

const fetchMock = vi.mocked(fetchQuestBoard);
const startMock = vi.mocked(startQuest);
const claimMock = vi.mocked(claimQuest);
const speedUpMock = vi.mocked(speedUpQuest);

const onUnauthenticated = vi.fn();
const onCharacterChanged = vi.fn();

async function loadedBoard() {
  const view = renderHook(() => useQuestBoard({ onUnauthenticated, onCharacterChanged }));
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
    const { result } = renderHook(() => useQuestBoard({ onUnauthenticated, onCharacterChanged }));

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

  it("claims the reward, shows the next offers and refreshes the character", async () => {
    claimMock.mockResolvedValue({ kind: "claimed", claim: ITEM_CLAIM });
    const result = await loadedBoard();

    await act(async () => {
      await result.current.claim();
    });

    expect(result.current.claimed).toEqual(ITEM_CLAIM);
    expect(boardOf(result.current.state)).toEqual(NEXT_BOARD);
    expect(onCharacterChanged).toHaveBeenCalledTimes(1);

    act(() => {
      result.current.dismissClaim();
    });
    expect(result.current.claimed).toBeNull();
  });

  it("speeds up the active quest and refreshes the wallet", async () => {
    const finished = boardWithActive(SPARRING, 0);
    speedUpMock.mockResolvedValue({ kind: "updated", board: finished });
    const result = await loadedBoard();

    await act(async () => {
      await result.current.speedUp();
    });

    expect(boardOf(result.current.state)).toEqual(finished);
    expect(onCharacterChanged).toHaveBeenCalledTimes(1);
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

  it("refreshes the character when gold teeth run out", async () => {
    speedUpMock.mockResolvedValue(questFailure("not_enough_gold_teeth"));
    const result = await loadedBoard();

    await act(async () => {
      await result.current.speedUp();
    });

    expect(result.current.notice?.text).toBe(QUEST_MESSAGES.not_enough_gold_teeth);
    expect(onCharacterChanged).toHaveBeenCalledTimes(1);
    expect(boardOf(result.current.state)).toEqual(BOARD);
  });

  it("keeps the quest to claim when the backpack is full", async () => {
    const ready = boardWithActive(SPARRING, 0);
    fetchMock.mockResolvedValue({ kind: "loaded", board: ready });
    claimMock.mockResolvedValue(questFailure("backpack_full"));
    const result = await loadedBoard();

    await act(async () => {
      await result.current.claim();
    });

    expect(result.current.notice?.text).toBe(QUEST_MESSAGES.backpack_full);
    expect(result.current.claimed).toBeNull();
    expect(boardOf(result.current.state)).toEqual(ready);
    expect(onCharacterChanged).toHaveBeenCalledTimes(1);
  });

  it("reloads the energy when the server says there is not enough", async () => {
    startMock.mockResolvedValue(questFailure("not_enough_quest_energy"));
    const result = await loadedBoard();
    fetchMock.mockResolvedValue({ kind: "loaded", board: boardWithEnergy(3, 60) });

    await act(async () => {
      await result.current.start(SPARRING.id);
    });

    expect(result.current.notice?.text).toBe(QUEST_MESSAGES.not_enough_quest_energy);
    await waitFor(() => expect(boardOf(result.current.state)?.energy.current).toBe(3));
  });

  it("keeps the board when a background refresh fails", async () => {
    const result = await loadedBoard();
    fetchMock.mockResolvedValue({ kind: "unavailable" });

    await act(async () => {
      result.current.reload();
    });

    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(boardOf(result.current.state)).toEqual(BOARD);
  });

  it("ignores a refresh that is older than the last action", async () => {
    const result = await loadedBoard();
    let answer: (value: Awaited<ReturnType<typeof fetchQuestBoard>>) => void = () => undefined;
    fetchMock.mockReturnValue(new Promise((resolve) => (answer = resolve)));
    const active = boardWithActive(SPARRING, 900);
    startMock.mockResolvedValue({ kind: "updated", board: active });

    act(() => {
      result.current.reload();
    });
    await act(async () => {
      await result.current.start(SPARRING.id);
      answer({ kind: "loaded", board: BOARD });
    });

    expect(boardOf(result.current.state)).toEqual(active);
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
