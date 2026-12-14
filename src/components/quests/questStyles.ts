export const PRIMARY_BUTTON = [
  "min-h-12 w-full -skew-x-12 bg-blood px-4 py-2 font-display text-xl tracking-wider text-white transition",
  "enabled:hover:brightness-110 enabled:active:translate-y-px disabled:cursor-not-allowed disabled:bg-white/12 disabled:text-white/50",
].join(" ");

export const SECONDARY_BUTTON = [
  "flex min-h-12 w-full items-center justify-center gap-3 border border-gold/50 bg-black/60 px-4 font-cond text-base font-bold tracking-[.06em] text-gold uppercase sm:w-auto",
  "enabled:hover:bg-black/80 disabled:cursor-not-allowed disabled:opacity-50",
].join(" ");

export const HINT = "m-0 text-center font-cond text-sm font-semibold text-white/70";
