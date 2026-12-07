import { ScreenAlert } from "@/components/game/ScreenAlert";
import type { ActionNotice } from "@/modules/character/hooks/useCharacterAction";

export function ActionNoticeBar({ notice }: { notice: ActionNotice | null }) {
  if (notice?.kind === "error") return <ScreenAlert key={notice.id}>{notice.text}</ScreenAlert>;

  return (
    <p className="sr-only" role="status">
      {notice?.text ?? ""}
    </p>
  );
}
