export type Box = { top: number; left: number; width: number; height: number };

export type Viewport = { width: number; height: number; bottomReserve: number };

export type Placement = { top: number; left: number; side: "top" | "bottom" };

export const TOOLTIP_GAP = 8;

export const VIEWPORT_MARGIN = 8;

export const MOBILE_BOTTOM_BAR = 88;

export const DESK_QUERY = "(min-width: 900px) and (min-aspect-ratio: 1/1)";

export function placeTooltip(trigger: Box, tooltip: { width: number; height: number }, viewport: Viewport): Placement {
  const bottomLimit = viewport.height - viewport.bottomReserve - VIEWPORT_MARGIN;
  const above = trigger.top - TOOLTIP_GAP - tooltip.height;
  const below = trigger.top + trigger.height + TOOLTIP_GAP;
  const fitsAbove = above >= VIEWPORT_MARGIN;
  const fitsBelow = below + tooltip.height <= bottomLimit;
  const side = fitsAbove || !fitsBelow ? "top" : "bottom";
  const rawTop = side === "top" ? above : below;
  const top = Math.max(VIEWPORT_MARGIN, Math.min(rawTop, bottomLimit - tooltip.height));
  const centered = trigger.left + trigger.width / 2 - tooltip.width / 2;
  const left = Math.max(VIEWPORT_MARGIN, Math.min(centered, viewport.width - VIEWPORT_MARGIN - tooltip.width));
  return { top, left, side };
}
