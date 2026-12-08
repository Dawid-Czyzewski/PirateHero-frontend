import { getJson, postJson } from "@/lib/api/apiClient";
import { HttpStatus, isSuccessful } from "@/lib/api/http";
import {
  actionFailure,
  characterActionResult,
  knownActionFailure,
  type ActionFailed,
  type ActionMessages,
  type CharacterActionResult,
  type Unauthenticated,
} from "@/modules/character/characterAction";
import type { PurchaseTarget } from "@/modules/character/backpack";
import { parseShopOffer, type ShopOffer } from "@/modules/shop/shopOffer";

export const SHOP_PATH = "/api/me/shop";

export const PURCHASES_PATH = `${SHOP_PATH}/purchases`;

export const REROLL_PATH = `${SHOP_PATH}/reroll`;

export type ShopOfferResult = { kind: "loaded"; offer: ShopOffer } | { kind: "missing" } | Unauthenticated | { kind: "unavailable" };

export type RerollResult = { kind: "rerolled"; offer: ShopOffer } | Unauthenticated | ActionFailed;

export const SHOP_ERRORS: ActionMessages = {
  "not-found": "Tego przedmiotu nie ma już w sklepie. Odśwież stronę.",
  refused: "Nie możesz teraz tego zrobić.",
  invalid: "Nie udało się kupić tego przedmiotu. Odśwież stronę i spróbuj ponownie.",
  network: "Brak połączenia z serwerem. Sprawdź internet i spróbuj ponownie.",
  unexpected: "Serwer ma chwilowy problem. Spróbuj ponownie za moment.",
};

export async function fetchShopOffer(): Promise<ShopOfferResult> {
  const result = await getJson(SHOP_PATH);
  if (result.kind === "network-error") return { kind: "unavailable" };
  if (result.status === HttpStatus.unauthorized) return { kind: "unauthenticated" };
  if (result.status === HttpStatus.notFound) return { kind: "missing" };

  const offer = isSuccessful(result) ? parseShopOffer(result.body) : null;
  return offer ? { kind: "loaded", offer } : { kind: "unavailable" };
}

export async function purchaseItem(itemId: string, target: PurchaseTarget = { type: "backpack" }): Promise<CharacterActionResult> {
  return characterActionResult(await postJson(PURCHASES_PATH, { itemId, target }), SHOP_ERRORS);
}

export async function rerollShop(): Promise<RerollResult> {
  const result = await postJson(REROLL_PATH, {});
  const known = knownActionFailure(result, SHOP_ERRORS);
  if (known) return known;

  const offer = result.kind === "response" && isSuccessful(result) ? parseShopOffer(result.body) : null;
  return offer ? { kind: "rerolled", offer } : actionFailure("unexpected", SHOP_ERRORS);
}
