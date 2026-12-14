const PLACEHOLDERS = ["a", "b", "c"] as const;

export function QuestBoardSkeleton() {
  return (
    <div role="status" aria-busy="true">
      <span className="sr-only">Wczytujemy zlecenia…</span>
      <ul className="m-0 grid list-none grid-cols-1 gap-3 p-0 desk:grid-cols-3" aria-hidden="true">
        {PLACEHOLDERS.map((id) => (
          <li key={id} className="h-64 animate-pulse border-2 border-white/10 bg-white/5 motion-reduce:animate-none" />
        ))}
      </ul>
    </div>
  );
}
