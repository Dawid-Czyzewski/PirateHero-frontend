const PLACEHOLDERS = ["a", "b", "c"] as const;

const BLOCK = "animate-pulse border-2 border-white/10 bg-white/5 motion-reduce:animate-none";

export function QuestBoardSkeleton() {
  return (
    <div role="status" aria-busy="true">
      <span className="sr-only">Wczytujemy misje…</span>
      <div className="flex flex-col gap-3 desk:gap-4" aria-hidden="true">
        <div className={`h-20 ${BLOCK}`} />
        <ul className="m-0 grid list-none grid-cols-1 gap-3 p-0 desk:grid-cols-3 desk:gap-4">
          {PLACEHOLDERS.map((id) => (
            <li key={id} className={`h-[34rem] ${BLOCK}`} />
          ))}
        </ul>
      </div>
    </div>
  );
}
