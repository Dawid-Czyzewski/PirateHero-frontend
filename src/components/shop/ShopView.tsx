"use client";

import { ShopScreen } from "@/components/shop/ShopScreen";
import { ErrorScreen, LoadingScreen } from "@/components/game/ScreenStatus";
import { useCharacterSheetSession } from "@/modules/character/hooks/CharacterSheetContext";

export function ShopView() {
  const { state, retry } = useCharacterSheetSession();

  if (state.kind === "loaded") return <ShopScreen character={state.character} />;
  if (state.kind === "unavailable") return <ErrorScreen message="Nie udało się wczytać zawodnika." onRetry={retry} />;
  return <LoadingScreen message="Otwieramy sklep…" />;
}
