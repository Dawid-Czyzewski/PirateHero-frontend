import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { LevelMeter } from "@/components/game/hud/LevelMeter";

function renderMeter() {
  render(<LevelMeter level={3} experience={{ current: 120, required: 300 }} />);
}

describe("LevelMeter", () => {
  it("shows the level and the experience in one line", () => {
    renderMeter();

    expect(screen.getByText("Poziom 3")).toBeInTheDocument();
    expect(
      screen.getByText(
        (_, element) => element?.tagName === "SPAN" && element.parentElement?.getAttribute("aria-hidden") === "true" && element.textContent === "120 / 300 XP",
      ),
    ).toBeInTheDocument();
    expect(screen.getByText("XP")).toHaveClass("max-sm:hidden");
  });

  it("exposes experience and what is missing to screen readers", () => {
    renderMeter();

    const bar = screen.getByRole("progressbar", { name: "Doświadczenie: 120 z 300 XP. Brakuje 180 XP do poziomu 4." });
    expect(bar).toHaveAttribute("aria-valuemin", "0");
    expect(bar).toHaveAttribute("aria-valuemax", "300");
    expect(bar).toHaveAttribute("aria-valuenow", "120");
    expect(bar.firstElementChild).toHaveStyle({ width: "40%" });
  });

  it("tells how much XP is missing only in a tooltip", async () => {
    renderMeter();

    expect(screen.queryByText("Brakuje 180 XP do poziomu 4")).not.toBeVisible();
    await userEvent.hover(screen.getByRole("progressbar").parentElement as HTMLElement);

    expect(await screen.findByRole("tooltip")).toHaveTextContent("Brakuje 180 XP do poziomu 4");
  });
});
