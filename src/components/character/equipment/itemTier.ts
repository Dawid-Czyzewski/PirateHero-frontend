import type { ItemTier } from "@/modules/character/equipment";

export const TIER_FRAME: Record<ItemTier, string> = {
  1: "border-zinc-500/70",
  2: "border-blood",
  3: "border-gold shadow-[0_0_14px_rgb(255_200_80/0.3)]",
};

export const TIER_TEXT: Record<ItemTier, string> = {
  1: "text-zinc-300",
  2: "text-[#ff8a95]",
  3: "text-gold-light",
};
