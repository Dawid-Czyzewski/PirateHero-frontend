import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { QuestRewardModal } from "@/components/quests/QuestRewardModal";
import { EMPTY_EQUIPMENT, itemSummary } from "@/modules/character/item";
import { FLYERS, ITEM_CLAIM, QUEST_GLOVES } from "@/modules/quests/__fixtures__/quests";
import { backpackPlaceLabel, QUEST_LABELS } from "@/modules/quests/quest";

describe("QuestRewardModal", () => {
  it("shows every reward and where the item landed", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(<QuestRewardModal reward={ITEM_CLAIM.reward} equipment={EMPTY_EQUIPMENT} onClose={onClose} />);

    expect(screen.getByRole("dialog", { name: QUEST_LABELS.rewardTitle })).toBeInTheDocument();
    expect(screen.getByText(`+${ITEM_CLAIM.reward.experience} XP`)).toBeInTheDocument();
    expect(screen.getByText(`+${ITEM_CLAIM.reward.onions}`)).toBeInTheDocument();
    expect(screen.getByRole("img", { name: itemSummary(QUEST_GLOVES) })).toBeInTheDocument();
    expect(screen.getByText(backpackPlaceLabel(2))).toBeInTheDocument();

    const confirm = screen.getByRole("button", { name: QUEST_LABELS.rewardConfirm });
    expect(confirm).toHaveFocus();
    await user.click(confirm);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("does not mention the backpack without an item", () => {
    render(<QuestRewardModal reward={{ ...FLYERS.reward, backpackIndex: null }} equipment={EMPTY_EQUIPMENT} onClose={vi.fn()} />);

    expect(screen.queryByRole("img", { name: itemSummary(QUEST_GLOVES) })).toBeNull();
    expect(screen.queryByText(backpackPlaceLabel(0))).toBeNull();
  });
});
