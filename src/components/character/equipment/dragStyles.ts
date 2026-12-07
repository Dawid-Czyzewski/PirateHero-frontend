export const DRAG_SOURCE = "touch-manipulation select-none [-webkit-touch-callout:none] data-dragging:opacity-35";

export const DROP_ZONE = [
  "rounded-sm outline-offset-2 transition",
  "data-[drop=valid]:outline-2 data-[drop=valid]:outline-dashed data-[drop=valid]:outline-ok/70",
  "data-[drop=valid]:data-over:bg-ok/15 data-[drop=valid]:data-over:outline-3 data-[drop=valid]:data-over:outline-solid data-[drop=valid]:data-over:outline-ok",
  "data-[drop=invalid]:opacity-45 data-[drop=invalid]:data-over:opacity-100 data-[drop=invalid]:data-over:bg-[#ff6b78]/15 data-[drop=invalid]:data-over:outline-3 data-[drop=invalid]:data-over:outline-solid data-[drop=invalid]:data-over:outline-[#ff6b78]",
].join(" ");
