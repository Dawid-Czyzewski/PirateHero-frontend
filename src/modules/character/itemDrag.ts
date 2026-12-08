import { firstFreePlace, type Backpack, type ItemSource, type PurchaseTarget } from "@/modules/character/backpack";
import { BACKPACK_CAPACITY, EQUIPMENT_SLOTS, type EquipmentSlot } from "@/modules/character/equipment";
import type { EquippedItems, Item } from "@/modules/character/item";

export type DragOrigin = "shop" | "backpack" | "slot";

export type DragSource = { origin: "shop"; item: Item } | { origin: "backpack"; item: Item; index: number } | { origin: "slot"; item: Item };

export type DropTarget = { kind: "backpack"; index: number } | { kind: "sell" } | { kind: "slot"; slot: EquipmentSlot };

export type DropAction =
  | { type: "buy"; item: Item; target: PurchaseTarget }
  | { type: "equip"; item: Item; index: number }
  | { type: "unequip"; item: Item; index?: number }
  | { type: "move"; item: Item; from: number; to: number }
  | { type: "sell"; item: Item; source: ItemSource };

export type Inventory = { onions: number; backpack: Backpack; equipment: EquippedItems };

export function dragSource(origin: DragOrigin, item: Item, index?: number): DragSource | null {
  if (origin !== "backpack") return { origin, item };
  return index === undefined ? null : { origin, item, index };
}

export function sameDragSource(first: DragSource, second: DragSource): boolean {
  if (first.origin === "backpack" && second.origin === "backpack") return first.index === second.index;
  return first.origin === second.origin && first.item.id === second.item.id;
}

export function targetKey(target: DropTarget): string {
  if (target.kind === "slot") return `slot:${target.slot}`;
  return target.kind === "backpack" ? `backpack:${target.index}` : target.kind;
}

export function parseTargetKey(key: string): DropTarget | null {
  if (key === "sell") return { kind: key };
  const index = Number(key.replace(/^backpack:/, ""));
  if (key.startsWith("backpack:") && Number.isInteger(index) && index >= 0 && index < BACKPACK_CAPACITY) return { kind: "backpack", index };
  const slot = EQUIPMENT_SLOTS.find((definition) => `slot:${definition.slot}` === key)?.slot;
  return slot ? { kind: "slot", slot } : null;
}

function purchase(item: Item, target: DropTarget, inventory: Inventory): DropAction | null {
  if (inventory.onions < item.price) return null;
  if (target.kind === "backpack")
    return inventory.backpack[target.index] === null ? { type: "buy", item, target: { type: "backpack", index: target.index } } : null;
  if (target.kind !== "slot" || target.slot !== item.slot) return null;
  const fits = inventory.equipment[item.slot] === null || firstFreePlace(inventory.backpack) !== null;
  return fits ? { type: "buy", item, target: { type: "slot", slot: item.slot } } : null;
}

function sourceOf(source: DragSource): ItemSource | null {
  if (source.origin === "backpack") return { type: "backpack", index: source.index };
  return source.origin === "slot" ? { type: "slot", slot: source.item.slot } : null;
}

function unequipInto(item: Item, index: number, backpack: Backpack): DropAction | null {
  const waiting = backpack[index];
  return waiting === null || waiting?.slot === item.slot ? { type: "unequip", item, index } : null;
}

export function dropAction(source: DragSource, target: DropTarget, inventory: Inventory): DropAction | null {
  const { item } = source;
  if (source.origin === "shop") return purchase(item, target, inventory);
  if (target.kind === "sell") {
    const from = sourceOf(source);
    return from ? { type: "sell", item, source: from } : null;
  }
  if (source.origin === "backpack") {
    if (target.kind === "slot") return target.slot === item.slot ? { type: "equip", item, index: source.index } : null;
    return target.index === source.index ? null : { type: "move", item, from: source.index, to: target.index };
  }
  return target.kind === "backpack" ? unequipInto(item, target.index, inventory.backpack) : null;
}

export function isSourcePlace(source: DragSource, target: DropTarget): boolean {
  return source.origin === "backpack" && target.kind === "backpack" && source.index === target.index;
}

export function isOwned(source: DragSource): boolean {
  return source.origin !== "shop";
}

export type DropHandlers = {
  buy?: (item: Item, target: PurchaseTarget) => void;
  equip: (item: Item, index: number) => void;
  unequip: (item: Item, index?: number) => void;
  move: (item: Item, from: number, to: number) => void;
  sell: (item: Item, source: ItemSource) => void;
};

export function performDrop(action: DropAction, handlers: DropHandlers): void {
  if (action.type === "buy") handlers.buy?.(action.item, action.target);
  else if (action.type === "equip") handlers.equip(action.item, action.index);
  else if (action.type === "unequip") handlers.unequip(action.item, action.index);
  else if (action.type === "move") handlers.move(action.item, action.from, action.to);
  else handlers.sell(action.item, action.source);
}
