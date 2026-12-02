import { postJson } from "@/lib/api/apiClient";
import { characterActionResult, type ActionMessages, type CharacterActionResult } from "@/modules/character/characterAction";
import type { EquipmentSlot } from "@/modules/character/equipment";

export const EQUIP_PATH = "/api/me/equipment/equip";

export const UNEQUIP_PATH = "/api/me/equipment/unequip";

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
