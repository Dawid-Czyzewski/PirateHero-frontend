"use client";

import { useRouter } from "next/navigation";
import { createContext, useCallback, useContext, type ReactNode } from "react";
import { AUTH_ROUTES } from "@/modules/auth/authRoutes";
import { useCharacterSheetSession } from "@/modules/character/hooks/CharacterSheetContext";
import { useQuestBoard, type QuestBoardSession } from "@/modules/quests/hooks/useQuestBoard";
import { useQuestCountdown } from "@/modules/quests/hooks/useQuestCountdown";
import { questPhase } from "@/modules/quests/questStatus";

const QuestBoardContext = createContext<QuestBoardSession | null>(null);

export function QuestBoardProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const { refresh } = useCharacterSheetSession();
  const goToLogin = useCallback(() => router.replace(AUTH_ROUTES.login), [router]);
  const session = useQuestBoard({ onUnauthenticated: goToLogin, onCharacterChanged: refresh });
  return <QuestBoardContext.Provider value={session}>{children}</QuestBoardContext.Provider>;
}

export function useQuestBoardSession(): QuestBoardSession {
  const session = useContext(QuestBoardContext);
  if (!session) throw new Error("useQuestBoardSession must be used inside QuestBoardProvider");
  return session;
}

export function useQuestReady(): boolean {
  const session = useContext(QuestBoardContext);
  const snapshot = session?.state.kind === "loaded" ? session.state.snapshot : null;
  const left = useQuestCountdown(snapshot?.timer ?? null);
  return snapshot ? questPhase(snapshot.board, left) === "ready" : false;
}
