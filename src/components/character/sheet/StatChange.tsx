export function StatChange({ change }: { change: number }) {
  const tone = change > 0 ? "text-ok" : change < 0 ? "text-[#ff6b78]" : "text-white/60";
  return <span className={`font-cond font-bold tabular-nums ${tone}`}>{change > 0 ? `+${change}` : change}</span>;
}
