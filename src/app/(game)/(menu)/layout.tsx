import type { ReactNode } from "react";
import { GameHud } from "@/components/game/hud/GameHud";
import { GameNav } from "@/components/game/nav/GameNav";
import { CharacterSheetProvider } from "@/modules/character/hooks/CharacterSheetContext";
import { QuestBoardProvider } from "@/modules/quests/hooks/QuestBoardContext";

export default function GameMenuLayout({ children }: { children: ReactNode }) {
  return (
    <CharacterSheetProvider>
      <QuestBoardProvider>
        <div className="[--side-menu-w:8rem] pb-[calc(4.5rem+env(safe-area-inset-bottom))] desk:pb-0 desk:pl-(--side-menu-w)">
          <GameHud />
          {children}
          <GameNav />
        </div>
      </QuestBoardProvider>
    </CharacterSheetProvider>
  );
}
