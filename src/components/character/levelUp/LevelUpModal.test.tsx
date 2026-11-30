import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { LevelUpModal } from "@/components/character/levelUp/LevelUpModal";
import { DEFAULT_APPEARANCE } from "@/modules/character/appearance";

const NOTICE = { from: 3, to: 4, maxHp: 40, nextThreshold: 400 };

function renderModal(onClose = vi.fn()) {
  render(<LevelUpModal notice={NOTICE} appearance={DEFAULT_APPEARANCE} onClose={onClose} />);
  return onClose;
}

describe("LevelUpModal", () => {
  it("announces the new level with what changed", () => {
    renderModal();

    const dialog = screen.getByRole("dialog", { name: "Nowy poziom!" });
    expect(within(dialog).getByText("Poziom", { selector: "span" }).parentElement).toHaveTextContent("Poziom 4");
    expect(within(dialog).getByText("Poziom", { selector: "dt" }).nextElementSibling).toHaveTextContent("3 → 4");
    expect(within(dialog).getByText("Maks. HP").nextElementSibling).toHaveTextContent("40");
    expect(within(dialog).getByText("Następny próg").nextElementSibling).toHaveTextContent("400 XP");
  });

  it("focuses the continue button and closes with it", async () => {
    const onClose = renderModal();

    const button = screen.getByRole("button", { name: "Dalej" });
    expect(button).toHaveFocus();
    await userEvent.click(button);

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("closes on Escape", async () => {
    const onClose = renderModal();

    await userEvent.keyboard("{Escape}");

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("drops entrance, glow and sparks for reduced motion", () => {
    renderModal();

    expect(screen.getByRole("dialog")).toHaveClass("animate-modal-in", "motion-reduce:animate-none");
    const burst = screen.getByTestId("level-up-burst");
    for (const animated of burst.querySelectorAll("[class*='animate-']")) {
      expect(animated).toHaveClass("motion-reduce:animate-none");
    }
    expect(burst.querySelectorAll(".animate-spark.motion-reduce\\:hidden")).toHaveLength(14);
  });
});
