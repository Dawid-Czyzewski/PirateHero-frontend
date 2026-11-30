import type { CSSProperties } from "react";

const SPARK_COUNT = 14;
const SPARK_REACH_REM = 9;

const SPARKS = Array.from({ length: SPARK_COUNT }, (_, index) => {
  const angle = (index / SPARK_COUNT) * Math.PI * 2;
  const reach = SPARK_REACH_REM * (index % 2 === 0 ? 1 : 0.7);
  return {
    id: index,
    style: {
      "--sx": `${(Math.cos(angle) * reach).toFixed(2)}rem`,
      "--sy": `${(Math.sin(angle) * reach).toFixed(2)}rem`,
      animationDelay: `${((index * 0.13) % 1.8).toFixed(2)}s`,
    } as CSSProperties,
  };
});

const GLOW =
  "size-full rounded-full bg-[radial-gradient(circle,rgb(255_210_90/0.45),rgb(225_25_45/0.18)_45%,transparent_70%)] animate-level-glow motion-reduce:animate-none";

export function LevelUpBurst() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true" data-testid="level-up-burst">
      <div className="absolute top-[38%] left-1/2 size-[22rem] -translate-x-1/2 -translate-y-1/2">
        <div className={GLOW} />
      </div>
      {SPARKS.map(({ id, style }) => (
        <span
          key={id}
          className="absolute top-[38%] left-1/2 size-2 rotate-45 bg-gold-light opacity-0 shadow-[0_0_8px_rgb(255_210_90)] animate-spark motion-reduce:hidden motion-reduce:animate-none"
          style={style}
        />
      ))}
    </div>
  );
}
