import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { QuestBoardContent } from "@/components/quests/QuestBoardContent";
import { BOARD, boardWithActive, FLYERS, OFFERS, SPARRING } from "@/modules/quests/__fixtures__/quests";
import { QUEST_LABELS, sendLabel, type QuestBoard } from "@/modules/quests/quest";
import { REROLL_BLOCKED_BY_ACTIVE, REROLL_BLOCKED_BY_TEETH, START_BLOCKED_BY_ACTIVE, type QuestPhase } from "@/modules/quests/questStatus";

function renderBoard(board: QuestBoard, phase: QuestPhase, secondsLeft = 0, goldTeeth = 10) {
  const handlers = { onStart: vi.fn(), onClaim: vi.fn(), onReroll: vi.fn() };
  render(<QuestBoardContent board={board} phase={phase} secondsLeft={secondsLeft} goldTeeth={goldTeeth} pending={null} {...handlers} />);
  return handlers;
}

describe("QuestBoardContent", () => {
  it("offers three quests to send", async () => {
    const user = userEvent.setup();
    const { onStart } = renderBoard(BOARD, "offers");

    for (const offer of OFFERS) {
      expect(screen.getByRole("button", { name: sendLabel(offer.title) })).toBeEnabled();
    }
    await user.click(screen.getByRole("button", { name: sendLabel(SPARRING.title) }));

    expect(onStart).toHaveBeenCalledWith(SPARRING.id);
    expect(screen.queryByRole("timer")).toBeNull();
  });

  it("locks the other offers while a quest runs and shows the countdown", () => {
    renderBoard(boardWithActive(SPARRING, 600), "active", 125);

    for (const offer of OFFERS) {
      const button = screen.getByRole("button", { name: sendLabel(offer.title) });
      expect(button).toBeDisabled();
      expect(button).toHaveAccessibleDescription(START_BLOCKED_BY_ACTIVE);
    }
    expect(screen.getByRole("timer")).toHaveTextContent("02:05");
    expect(screen.getByRole("progressbar", { name: QUEST_LABELS.progress })).toHaveAttribute("aria-valuenow", "79");
    expect(screen.queryByRole("button", { name: QUEST_LABELS.claim })).toBeNull();
    expect(screen.getByRole("button", { name: new RegExp(QUEST_LABELS.reroll) })).toHaveAccessibleDescription(REROLL_BLOCKED_BY_ACTIVE);
  });

  it("lets the player claim a finished quest", async () => {
    const user = userEvent.setup();
    const { onClaim } = renderBoard(boardWithActive(FLYERS, 0), "ready");

    await user.click(screen.getByRole("button", { name: QUEST_LABELS.claim }));

    expect(onClaim).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("timer")).toBeNull();
  });

  it("asks for new quests only with a gold tooth", async () => {
    const user = userEvent.setup();
    const { onReroll } = renderBoard(BOARD, "offers", 0, 1);

    await user.click(screen.getByRole("button", { name: new RegExp(QUEST_LABELS.reroll) }));
    expect(onReroll).toHaveBeenCalledTimes(1);
  });

  it("explains why new quests are out of reach without gold teeth", () => {
    renderBoard(BOARD, "offers", 0, 0);

    const reroll = screen.getByRole("button", { name: new RegExp(QUEST_LABELS.reroll) });
    expect(reroll).toBeDisabled();
    expect(reroll).toHaveAccessibleDescription(REROLL_BLOCKED_BY_TEETH);
  });

  it("shows an empty board", () => {
    renderBoard({ ...BOARD, offers: [] }, "offers");

    expect(screen.getByText(QUEST_LABELS.empty)).toBeInTheDocument();
    expect(within(document.body).queryAllByRole("article")).toHaveLength(0);
  });
});
