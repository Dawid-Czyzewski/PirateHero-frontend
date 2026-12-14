"use client";

import { ErrorScreen, LoadingScreen } from "@/components/game/ScreenStatus";
import { QuestsScreen } from "@/components/quests/QuestsScreen";
import { useCharacterSheetSession } from "@/modules/character/hooks/CharacterSheetContext";

export function QuestsView() {
  const { state, retry } = useCharacterSheetSession();

  if (state.kind === "loaded") return <QuestsScreen character={state.character} />;
  if (state.kind === "unavailable") return <ErrorScreen message="Nie udało się wczytać zawodnika." onRetry={retry} />;
  return <LoadingScreen message="Zaglądamy na tablicę zleceń…" />;
}
