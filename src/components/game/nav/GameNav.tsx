"use client";

import { usePathname } from "next/navigation";
import { BottomBar } from "@/components/game/nav/BottomBar";
import { SideMenu } from "@/components/game/nav/SideMenu";
import { menuBadges } from "@/modules/game/gameMenu";
import { useQuestReady } from "@/modules/quests/hooks/QuestBoardContext";

export function GameNav() {
  const pathname = usePathname();
  const badges = menuBadges(useQuestReady());

  return (
    <>
      <SideMenu pathname={pathname} badges={badges} />
      <BottomBar pathname={pathname} badges={badges} />
    </>
  );
}
