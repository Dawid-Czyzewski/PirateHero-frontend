import { postJson } from "@/lib/api/apiClient";
import { isSuccessful } from "@/lib/api/http";
import { isCount, isObject } from "@/lib/api/json";
import {
  actionFailure,
  characterActionResult,
  knownActionFailure,
  type ActionFailed,
  type ActionMessages,
  type CharacterActionResult,
  type Unauthenticated,
} from "@/modules/character/characterAction";
import type { CharacterSheet } from "@/modules/character/characterSheet";
import type { EquipmentSlot } from "@/modules/character/equipment";
import { parseCharacterSheet } from "@/modules/character/parseCharacterSheet";

export const EQUIP_PATH = "/api/me/equipment/equip";

export const UNEQUIP_PATH = "/api/me/equipment/unequip";

export const SALES_PATH = "/api/me/inventory/sales";

export type ItemSource = { type: "backpack"; index: number } | { type: "slot"; slot: EquipmentSlot };

export type SaleResult = { kind: "sold"; character: CharacterSheet; earned: number } | Unauthenticated | ActionFailed;

export const EQUIPMENT_ERRORS: ActionMessages = {
  "not-found": "Tego przedmiotu nie ma już w plecaku. Odśwież stronę.",
  refused: "Nie możesz teraz tego zrobić.",
  invalid: "Nie udało się zmienić ekwipunku. Odśwież stronę i spróbuj ponownie.",
  network: "Brak połączenia z serwerem. Sprawdź internet i spróbuj ponownie.",
  unexpected: "Serwer ma chwilowy problem. Spróbuj ponownie za moment.",
};

export async function equipItem(itemId: string): Promise<CharacterActionResult> {
  return characterActionResult(await postJson(EQUIP_PATH, { itemId }), EQUIPMENT_ERRORS);
}

export async function unequipItem(slot: EquipmentSlot): Promise<CharacterActionResult> {
  return characterActionResult(await postJson(UNEQUIP_PATH, { slot }), EQUIPMENT_ERRORS);
}

export async function sellItem(source: ItemSource): Promise<SaleResult> {
  const result = await postJson(SALES_PATH, { source });
  const known = knownActionFailure(result, EQUIPMENT_ERRORS);
  if (known) return known;

  const body = result.kind === "response" && isSuccessful(result) && isObject(result.body) ? result.body : null;
  const character = body ? parseCharacterSheet(body.character) : null;
  return character && body && isCount(body.earned) ? { kind: "sold", character, earned: body.earned } : actionFailure("unexpected", EQUIPMENT_ERRORS);
}
