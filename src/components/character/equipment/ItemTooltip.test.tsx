import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ItemTooltip } from "@/components/character/equipment/ItemTooltip";
import { HAND_WRAPS, RED_GLOVES } from "@/modules/shop/__fixtures__/shop";

describe("ItemTooltip", () => {
  it("shows name, slot, quality, bonus and the buy price of a shop item", () => {
    render(<ItemTooltip item={RED_GLOVES} price="buy" />);

    expect(screen.getByText("Czerwone rękawice treningowe")).toHaveClass("text-[#ff8a95]");
    expect(screen.getByText("Rękawice · Rzadki")).toBeInTheDocument();
    expect(screen.getByText("+2 Siła")).toBeInTheDocument();
    expect(screen.getByText("Cena: 80")).toBeInTheDocument();
    expect(screen.queryByText(/poziom/i)).not.toBeInTheDocument();
  });

  it("shows the sell price of an owned item", () => {
    render(<ItemTooltip item={HAND_WRAPS} price="sell" />);

    expect(screen.getByText("Sprzedaż: 7")).toBeInTheDocument();
  });

  it("compares with the worn item in green when the new one is better", () => {
    render(<ItemTooltip item={RED_GLOVES} price="buy" worn={HAND_WRAPS} />);

    expect(screen.getByText("Założone: Bandaże bokserskie (+1 Siła)")).toBeInTheDocument();
    expect(screen.getByText("Zmiana: +1 Siła")).toHaveClass("text-ok");
  });

  it("compares in red when the new one is worse and against an empty slot", () => {
    const { rerender } = render(<ItemTooltip item={HAND_WRAPS} price="sell" worn={RED_GLOVES} />);
    expect(screen.getByText("Zmiana: -1 Siła")).toHaveClass("text-[#ff6b78]");

    rerender(<ItemTooltip item={HAND_WRAPS} price="sell" worn={null} />);
    expect(screen.getByText("Slot jest pusty")).toBeInTheDocument();
    expect(screen.getByText("Zmiana: +1 Siła")).toHaveClass("text-ok");
  });
});
