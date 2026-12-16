import { afterEach, describe, expect, it, vi } from "vitest";
import { getJson, postJson, type ApiResult } from "@/lib/api/apiClient";
import { BOARD, boardResponse, boardWithActive, claimResponse, ITEM_CLAIM, SPARRING } from "@/modules/quests/__fixtures__/quests";
import {
  claimQuest,
  CLAIM_QUEST_PATH,
  fetchQuestBoard,
  QUEST_MESSAGES,
  QUESTS_PATH,
  speedUpQuest,
  SPEED_UP_QUEST_PATH,
  startQuest,
  START_QUEST_PATH,
  type QuestBoardResult,
  type QuestBoardUpdate,
} from "@/modules/quests/questApi";

vi.mock("@/lib/api/apiClient", () => ({ getJson: vi.fn(), postJson: vi.fn() }));

const getJsonMock = vi.mocked(getJson);
const postJsonMock = vi.mocked(postJson);

function respond(status: number, body: unknown = null): ApiResult {
  return { kind: "response", status, body };
}

function problem(status: number, code: string): ApiResult {
  return respond(status, { status, detail: "Server side text", code });
}

describe("fetchQuestBoard", () => {
  afterEach(() => {
    getJsonMock.mockReset();
  });

  it("loads the board of the player", async () => {
    getJsonMock.mockResolvedValue(respond(200, boardResponse(BOARD)));

    expect(await fetchQuestBoard()).toEqual({ kind: "loaded", board: BOARD });
    expect(getJsonMock).toHaveBeenCalledWith(QUESTS_PATH);
  });

  it.each<[string, ApiResult, QuestBoardResult]>([
    ["expired session", respond(401), { kind: "unauthenticated" }],
    ["missing character", problem(404, "character_not_found"), { kind: "missing" }],
    ["server error", respond(500), { kind: "unavailable" }],
    ["broken board", respond(200, { offers: "none" }), { kind: "unavailable" }],
    ["no connection", { kind: "network-error" }, { kind: "unavailable" }],
  ])("handles %s", async (_, response, expected) => {
    getJsonMock.mockResolvedValue(response);

    expect(await fetchQuestBoard()).toEqual(expected);
  });
});

describe("quest actions", () => {
  afterEach(() => {
    postJsonMock.mockReset();
  });

  it("starts the chosen offer", async () => {
    const board = boardWithActive(SPARRING, 600);
    postJsonMock.mockResolvedValue(respond(200, boardResponse(board)));

    expect(await startQuest(SPARRING.id)).toEqual({ kind: "updated", board });
    expect(postJsonMock).toHaveBeenCalledWith(START_QUEST_PATH, { offerId: SPARRING.id });
  });

  it("speeds up the active quest", async () => {
    const board = boardWithActive(SPARRING, 0);
    postJsonMock.mockResolvedValue(respond(200, boardResponse(board)));

    expect(await speedUpQuest()).toEqual({ kind: "updated", board });
    expect(postJsonMock).toHaveBeenCalledWith(SPEED_UP_QUEST_PATH, {});
  });

  it("claims the reward with the level change and the next board", async () => {
    postJsonMock.mockResolvedValue(respond(200, claimResponse(ITEM_CLAIM)));

    expect(await claimQuest()).toEqual({ kind: "claimed", claim: ITEM_CLAIM });
    expect(postJsonMock).toHaveBeenCalledWith(CLAIM_QUEST_PATH, {});
  });

  it.each([
    ["quest_active", 409],
    ["quest_in_progress", 409],
    ["quest_not_active", 409],
    ["quest_already_finished", 409],
    ["quest_offer_not_found", 404],
    ["not_enough_quest_energy", 409],
    ["backpack_full", 409],
    ["not_enough_gold_teeth", 409],
  ] as const)("explains the %s error in the player's language", async (code, status) => {
    postJsonMock.mockResolvedValue(problem(status, code));

    expect(await startQuest(SPARRING.id)).toEqual<QuestBoardUpdate>({ kind: "failure", code, message: QUEST_MESSAGES[code] });
  });

  it.each<[string, ApiResult, QuestBoardUpdate]>([
    ["expired session", respond(401), { kind: "unauthenticated" }],
    ["no connection", { kind: "network-error" }, { kind: "failure", code: "network", message: QUEST_MESSAGES.network }],
    ["unknown error", problem(500, "boom"), { kind: "failure", code: "unexpected", message: QUEST_MESSAGES.unexpected }],
    ["broken board", respond(200, { offers: 3 }), { kind: "failure", code: "unexpected", message: QUEST_MESSAGES.unexpected }],
  ])("handles %s while speeding up", async (_, response, expected) => {
    postJsonMock.mockResolvedValue(response);

    expect(await speedUpQuest()).toEqual(expected);
  });

  it("refuses a broken claim answer", async () => {
    postJsonMock.mockResolvedValue(respond(200, { reward: { experience: 6, onions: 4 } }));

    expect(await claimQuest()).toEqual({ kind: "failure", code: "unexpected", message: QUEST_MESSAGES.unexpected });
  });
});
