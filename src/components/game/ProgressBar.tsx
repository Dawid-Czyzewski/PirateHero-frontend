import type { ReactNode } from "react";

type ProgressBarProps = { label: string; value: number; max: number; fillClassName: string; caption?: ReactNode; className?: string };

export function ProgressBar({ label, value, max, fillClassName, caption, className = "h-3.5" }: ProgressBarProps) {
  const percent = max > 0 ? Math.min(100, (value / max) * 100) : 0;

  return (
    <div
      className={`relative overflow-hidden rounded-sm border border-black bg-black/60 shadow-[inset_0_1px_2px_rgb(0_0_0/0.8)] ${className}`}
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={value}
    >
      <span
        className={`block h-full shadow-[inset_0_1px_0_rgb(255_255_255/0.3)] transition-[width] duration-500 motion-reduce:transition-none ${fillClassName}`}
        style={{ width: `${percent}%` }}
      />
      {caption ? (
        <span
          className="absolute inset-0 grid place-items-center font-cond text-sm leading-none font-bold tracking-[.04em] whitespace-nowrap text-white tabular-nums [text-shadow:0_1px_2px_#000]"
          aria-hidden="true"
        >
          <span>{caption}</span>
        </span>
      ) : null}
    </div>
  );
}
