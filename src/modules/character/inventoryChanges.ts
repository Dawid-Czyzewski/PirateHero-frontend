import { firstFreePlace, type Backpack, type ItemSource, type PurchaseTarget } from "@/modules/character/backpack";
import { HP_PER_ENDURANCE, HP_PER_LEVEL, STATS, type CharacterSheet, type CharacterStats } from "@/modules/character/characterSheet";
import type { EquipmentSlot } from "@/modules/character/equipment";
import type { EquippedItems, Item } from "@/modules/character/item";

export type CharacterChange = (character: CharacterSheet) => CharacterSheet;

function placed(backpack: Backpack, index: number, item: Item | null): Backpack {
  return backpack.map((current, place) => (place === index ? item : current));
}

function bonusesOf(equipment: EquippedItems): CharacterStats {
  const worn = Object.values(equipment).filter((item) => item !== null);
  return Object.fromEntries(
    STATS.map(({ key }) => [key, worn.reduce((total, item) => total + (item.bonus.stat === key ? item.bonus.value : 0), 0)]),
  ) as CharacterStats;
}

function withInventory(character: CharacterSheet, equipment: EquippedItems, backpack: Backpack, onions = character.wallet.onions): CharacterSheet {
  const bonuses = bonusesOf(equipment);
  const endurance = character.stats.endurance + bonuses.endurance;
  return {
    ...character,
    equipment,
    backpack,
    bonuses,
    maxHp: endurance * HP_PER_ENDURANCE + character.level * HP_PER_LEVEL,
    wallet: { ...character.wallet, onions },
  };
}

export function buying(item: Item, target: PurchaseTarget): CharacterChange {
  return (character) => {
    const onions = character.wallet.onions - item.price;
    if (onions < 0) return character;
    const { backpack, equipment } = character;
    if (target.type === "backpack") {
      const index = target.index ?? firstFreePlace(backpack);
      return index === null || backpack[index] !== null ? character : withInventory(character, equipment, placed(backpack, index, item), onions);
    }
    const worn = equipment[target.slot];
    const free = firstFreePlace(backpack);
    if (worn && free === null) return character;
    const packed = worn && free !== null ? placed(backpack, free, worn) : backpack;
    return withInventory(character, { ...equipment, [target.slot]: item }, packed, onions);
  };
}

export function equipping(index: number): CharacterChange {
  return (character) => {
    const item = character.backpack[index];
    if (!item) return character;
    const { equipment } = character;
    return withInventory(character, { ...equipment, [item.slot]: item }, placed(character.backpack, index, equipment[item.slot]));
  };
}

export function unequipping(slot: EquipmentSlot, index?: number): CharacterChange {
  return (character) => {
    const worn = character.equipment[slot];
    const place = index ?? firstFreePlace(character.backpack);
    if (!worn || place === null) return character;
    const waiting = character.backpack[place] ?? null;
    if (waiting && waiting.slot !== slot) return character;
    return withInventory(character, { ...character.equipment, [slot]: waiting }, placed(character.backpack, place, worn));
  };
}

export function moving(from: number, to: number): CharacterChange {
  return (character) => {
    const item = character.backpack[from];
    if (!item || from === to) return character;
    const target = character.backpack[to] ?? null;
    return withInventory(character, character.equipment, placed(placed(character.backpack, from, target), to, item));
  };
}

export function selling(source: ItemSource): CharacterChange {
  return (character) => {
    const item = source.type === "slot" ? character.equipment[source.slot] : character.backpack[source.index];
    if (!item) return character;
    const onions = character.wallet.onions + item.sellPrice;
    if (source.type === "slot") return withInventory(character, { ...character.equipment, [source.slot]: null }, character.backpack, onions);
    return withInventory(character, character.equipment, placed(character.backpack, source.index, null), onions);
  };
}
