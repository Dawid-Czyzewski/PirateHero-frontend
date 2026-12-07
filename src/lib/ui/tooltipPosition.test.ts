import { describe, expect, it } from "vitest";
import { placeTooltip } from "@/lib/ui/tooltipPosition";

const VIEWPORT = { width: 400, height: 800, bottomReserve: 0 };
const TOOLTIP = { width: 200, height: 100 };

describe("placeTooltip", () => {
  it("opens above the trigger when there is room", () => {
    expect(placeTooltip({ top: 300, left: 100, width: 50, height: 50 }, TOOLTIP, VIEWPORT)).toEqual({ top: 192, left: 25, side: "top" });
  });

  it("flips below the trigger near the top of the screen", () => {
    expect(placeTooltip({ top: 20, left: 100, width: 50, height: 50 }, TOOLTIP, VIEWPORT)).toMatchObject({ top: 78, side: "bottom" });
  });

  it("stays inside the left and right edges", () => {
    expect(placeTooltip({ top: 300, left: 0, width: 40, height: 40 }, TOOLTIP, VIEWPORT).left).toBe(8);
    expect(placeTooltip({ top: 300, left: 380, width: 20, height: 40 }, TOOLTIP, VIEWPORT).left).toBe(192);
  });

  it("never covers the bottom bar on a phone", () => {
    const placement = placeTooltip({ top: 20, left: 100, width: 50, height: 600 }, TOOLTIP, { ...VIEWPORT, bottomReserve: 88 });

    expect(placement.top + TOOLTIP.height).toBeLessThanOrEqual(800 - 88 - 8);
  });
});
