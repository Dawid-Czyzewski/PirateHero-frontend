import { ScreenAlert } from "@/components/game/ScreenAlert";
import type { ActionNotice } from "@/modules/character/hooks/useCharacterAction";

export function ActionNoticeBar({ notice }: { notice: ActionNotice | null }) {
  if (notice?.kind === "error") return <ScreenAlert key={notice.id}>{notice.text}</ScreenAlert>;

  return (
    <p className={notice ? "m-0 border-l-4 border-ok bg-black/70 px-3 py-2 font-cond text-base font-semibold text-white" : "sr-only"} role="status">
      {notice?.text ?? ""}
    </p>
  );
}
