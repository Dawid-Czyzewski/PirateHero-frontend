const STROKE = [
  "relative inline-block -rotate-2 bg-blood px-8 pt-2 pb-1 font-display text-5xl leading-none tracking-wider text-white uppercase desk:text-6xl",
  "[clip-path:polygon(2%_12%,9%_0,24%_8%,41%_1%,58%_7%,76%_0,92%_6%,100%_22%,97%_48%,100%_76%,93%_100%,74%_92%,55%_100%,36%_93%,18%_100%,4%_90%,0_64%,3%_38%)]",
  "[text-shadow:0_3px_0_#5a0d12] shadow-[0_8px_24px_rgb(0_0_0/0.6)]",
].join(" ");

export function QuestsTitle() {
  return (
    <h1 className="m-0 text-center">
      <span className={STROKE}>Zlecenia</span>
    </h1>
  );
}
