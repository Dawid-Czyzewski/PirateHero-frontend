import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { QuestBoardContent } from "@/components/quests/QuestBoardContent";
import { EMPTY_BACKPACK } from "@/modules/character/backpack";
import { EMPTY_EQUIPMENT, itemSummary } from "@/modules/character/item";
import { BELT_WATCH, BOARD, boardWithActive, boardWithEnergy, FLYERS, OFFERS, QUEST_GLOVES, SPARRING } from "@/modules/quests/__fixtures__/quests";
import { durationLabel, QUEST_LABELS, startLabel, type QuestBoard } from "@/modules/quests/quest";
import {
  CLAIM_BLOCKED_BY_BACKPACK,
  ENERGY_WAIT_PREFIX,
  SPEED_UP_BLOCKED_BY_TEETH,
  START_BLOCKED_BY_ACTIVE,
  START_BLOCKED_BY_THIS,
  type QuestPhase,
} from "@/modules/quests/questStatus";

type Options = { secondsLeft?: number; goldTeeth?: number; backpackFull?: boolean };

function renderBoard(board: QuestBoard, phase: QuestPhase, { secondsLeft = 0, goldTeeth = 10, backpackFull = false }: Options = {}) {
  const handlers = { onStart: vi.fn(), onClaim: vi.fn(), onSpeedUp: vi.fn() };
  const character = {
    wallet: { onions: 100, goldTeeth, reach: 0, medals: 0 },
    equipment: EMPTY_EQUIPMENT,
    backpack: backpackFull ? EMPTY_BACKPACK.map(() => QUEST_GLOVES) : EMPTY_BACKPACK,
  };
  render(<QuestBoardContent board={board} phase={phase} secondsLeft={secondsLeft} energy={board.energy} character={character} pending={null} {...handlers} />);
  return handlers;
}

function card(title: string) {
  return within(screen.getByRole("article", { name: title }));
}

function speedUpButton() {
  return screen.getByRole("button", { name: new RegExp(QUEST_LABELS.speedUp) });
}

describe("QuestBoardContent", () => {
  it("shows three quests with story, time, energy cost and reward", async () => {
    const user = userEvent.setup();
    const { onStart } = renderBoard(BOARD, "offers");

    for (const offer of OFFERS) {
      expect(card(offer.title).getByText(offer.description)).toBeInTheDocument();
      expect(card(offer.title).getByText(durationLabel(offer.durationSeconds))).toBeInTheDocument();
      expect(card(offer.title).getByText(String(offer.energyCost))).toBeInTheDocument();
      expect(card(offer.title).getByText(`+${offer.reward.experience} XP`)).toBeInTheDocument();
      expect(card(offer.title).getByText(`+${offer.reward.onions}`)).toBeInTheDocument();
    }
    await user.click(screen.getByRole("button", { name: startLabel(SPARRING.title) }));

    expect(onStart).toHaveBeenCalledWith(SPARRING.id);
    expect(screen.queryByRole("timer", { name: QUEST_LABELS.progress })).toBeNull();
  });

  it("describes the item reward in a tooltip", async () => {
    const user = userEvent.setup();
    renderBoard(BOARD, "offers");

    expect(card(FLYERS.title).queryByRole("img", { name: itemSummary(QUEST_GLOVES) })).toBeNull();
    await user.hover(card(BELT_WATCH.title).getByRole("img", { name: itemSummary(QUEST_GLOVES) }));

    expect(screen.getByRole("tooltip")).toHaveTextContent(QUEST_GLOVES.name);
  });

  it("shows the quest energy and locks quests that cost more", () => {
    renderBoard(boardWithEnergy(18, 60), "offers");

    expect(screen.getByRole("progressbar", { name: new RegExp(QUEST_LABELS.energy) })).toHaveAttribute("aria-valuenow", "18");
    expect(screen.getByRole("region", { name: QUEST_LABELS.energy })).toHaveTextContent("1:00");
    expect(screen.getByRole("button", { name: startLabel(FLYERS.title) })).toBeEnabled();
    const long = screen.getByRole("button", { name: startLabel(BELT_WATCH.title) });
    expect(long).toBeDisabled();
    expect(long).toHaveAccessibleDescription(`${ENERGY_WAIT_PREFIX} 6:00`);
  });

  it("locks the offers while a quest runs and shows the countdown", () => {
    renderBoard(boardWithActive(SPARRING, 900), "active", { secondsLeft: 125 });

    for (const offer of OFFERS) {
      const button = screen.getByRole("button", { name: startLabel(offer.title) });
      expect(button).toBeDisabled();
      expect(button).toHaveAccessibleDescription(offer === SPARRING ? START_BLOCKED_BY_THIS : START_BLOCKED_BY_ACTIVE);
    }
    expect(screen.getByText("02:05")).toHaveAttribute("role", "timer");
    expect(screen.getByRole("progressbar", { name: QUEST_LABELS.progress })).toHaveAttribute("aria-valuenow", "86");
    expect(screen.queryByRole("button", { name: QUEST_LABELS.claim })).toBeNull();
  });

  it("offers to speed up for the gold teeth that match the time left", async () => {
    const user = userEvent.setup();
    const { onSpeedUp } = renderBoard(boardWithActive(BELT_WATCH, 1800), "active", { secondsLeft: 1100, goldTeeth: 2 });

    expect(speedUpButton()).toHaveTextContent(/2$/);
    await user.click(speedUpButton());

    expect(onSpeedUp).toHaveBeenCalledTimes(1);
  });

  it("explains why speeding up is out of reach without gold teeth", () => {
    renderBoard(boardWithActive(BELT_WATCH, 1800), "active", { secondsLeft: 1800, goldTeeth: 2 });

    expect(speedUpButton()).toBeDisabled();
    expect(speedUpButton()).toHaveAccessibleDescription(SPEED_UP_BLOCKED_BY_TEETH);
  });

  it("lets the player claim a finished quest", async () => {
    const user = userEvent.setup();
    const { onClaim } = renderBoard(boardWithActive(FLYERS, 0), "ready", { backpackFull: true });

    const claim = screen.getByRole("button", { name: QUEST_LABELS.claim });
    expect(claim).not.toHaveAccessibleDescription();
    await user.click(claim);

    expect(onClaim).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("button", { name: new RegExp(QUEST_LABELS.speedUp) })).toBeNull();
  });

  it("warns about a full backpack before claiming an item", () => {
    renderBoard(boardWithActive(BELT_WATCH, 0), "ready", { backpackFull: true });

    expect(screen.getByRole("button", { name: QUEST_LABELS.claim })).toHaveAccessibleDescription(CLAIM_BLOCKED_BY_BACKPACK);
    expect(screen.getByRole("link", { name: QUEST_LABELS.openBackpack })).toBeInTheDocument();
  });

  it("shows an empty board", () => {
    renderBoard({ ...BOARD, offers: [] }, "offers");

    expect(screen.getByText(QUEST_LABELS.empty)).toBeInTheDocument();
    expect(screen.queryAllByRole("article")).toHaveLength(0);
  });
});
