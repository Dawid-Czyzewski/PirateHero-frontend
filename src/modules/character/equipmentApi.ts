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
import type { ItemSource } from "@/modules/character/backpack";
import type { EquipmentSlot } from "@/modules/character/equipment";
import { parseCharacterSheet } from "@/modules/character/parseCharacterSheet";

export const EQUIP_PATH = "/api/me/equipment/equip";

export const UNEQUIP_PATH = "/api/me/equipment/unequip";

export const SALES_PATH = "/api/me/inventory/sales";

export const BACKPACK_MOVES_PATH = "/api/me/backpack/moves";

export type SaleResult = { kind: "sold"; character: CharacterSheet; earned: number } | Unauthenticated | ActionFailed;

export const EQUIPMENT_ERRORS: ActionMessages = {
  "not-found": "Tego przedmiotu nie ma już w plecaku. Odśwież stronę.",
  refused: "Nie możesz teraz tego zrobić.",
  invalid: "Nie udało się zmienić ekwipunku. Odśwież stronę i spróbuj ponownie.",
  network: "Brak połączenia z serwerem. Sprawdź internet i spróbuj ponownie.",
  unexpected: "Serwer ma chwilowy problem. Spróbuj ponownie za moment.",
};

export async function equipItem(backpackIndex: number): Promise<CharacterActionResult> {
  return characterActionResult(await postJson(EQUIP_PATH, { backpackIndex }), EQUIPMENT_ERRORS);
}

export async function unequipItem(slot: EquipmentSlot, backpackIndex?: number): Promise<CharacterActionResult> {
  return characterActionResult(await postJson(UNEQUIP_PATH, backpackIndex === undefined ? { slot } : { slot, backpackIndex }), EQUIPMENT_ERRORS);
}

export async function moveBackpackItem(from: number, to: number): Promise<CharacterActionResult> {
  return characterActionResult(await postJson(BACKPACK_MOVES_PATH, { from, to }), EQUIPMENT_ERRORS);
}

export async function sellItem(source: ItemSource): Promise<SaleResult> {
  const result = await postJson(SALES_PATH, { source });
  const known = knownActionFailure(result, EQUIPMENT_ERRORS);
  if (known) return known;

  const body = result.kind === "response" && isSuccessful(result) && isObject(result.body) ? result.body : null;
  const character = body ? parseCharacterSheet(body.character) : null;
  return character && body && isCount(body.earned) ? { kind: "sold", character, earned: body.earned } : actionFailure("unexpected", EQUIPMENT_ERRORS);
}
