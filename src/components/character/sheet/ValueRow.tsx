"use client";

import type { ReactNode } from "react";
import { Tooltip } from "@/components/ui/Tooltip";

type ValueRowProps = {
  icon: ReactNode;
  label: string;
  value: string;
  tooltip?: ReactNode;
};

const VALUE = "m-0 font-cond text-2xl font-bold text-gold-light tabular-nums";

export function ValueRow({ icon, label, value, tooltip }: ValueRowProps) {
  return (
    <div className="flex min-h-12 min-w-0 items-center gap-2.5 border-b border-white/10 py-1 last:border-0">
      <span className="grid size-9 shrink-0 place-items-center">{icon}</span>
      <dt className="min-w-0 flex-1 font-cond leading-tight [overflow-wrap:anywhere] text-lg font-bold tracking-[.03em] text-[#f3eadb] uppercase">{label}</dt>
      {tooltip ? (
        <Tooltip content={tooltip}>
          {(trigger) => (
            <dd className={VALUE}>
              <span {...trigger} tabIndex={0} className="inline-flex min-h-11 min-w-11 cursor-help items-center justify-end rounded-sm px-1 underline decoration-gold/40 decoration-dotted underline-offset-4">
                {value}
              </span>
            </dd>
          )}
        </Tooltip>
      ) : (
        <dd className={VALUE}>{value}</dd>
      )}
    </div>
  );
}
