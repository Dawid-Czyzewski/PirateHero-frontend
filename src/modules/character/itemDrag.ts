import { BACKPACK_CAPACITY, EQUIPMENT_SLOTS, type EquipmentSlot } from "@/modules/character/equipment";
import type { EquippedItems, Item } from "@/modules/character/item";

export type DragOrigin = "shop" | "backpack" | "slot";

export type DragSource = { origin: DragOrigin; item: Item };

export type DropTarget = { kind: "backpack" } | { kind: "sell" } | { kind: "slot"; slot: EquipmentSlot };

export type PurchaseTarget = "backpack" | EquipmentSlot;

export type DropAction =
  { type: "buy"; item: Item; target: PurchaseTarget } | { type: "equip"; item: Item } | { type: "unequip"; item: Item } | { type: "sell"; item: Item };

export type Inventory = { onions: number; backpackSize: number; equipment: EquippedItems };

export function targetKey(target: DropTarget): string {
  return target.kind === "slot" ? `slot:${target.slot}` : target.kind;
}

export function parseTargetKey(key: string): DropTarget | null {
  if (key === "backpack" || key === "sell") return { kind: key };
  const slot = EQUIPMENT_SLOTS.find((definition) => `slot:${definition.slot}` === key)?.slot;
  return slot ? { kind: "slot", slot } : null;
}

function hasRoom(inventory: Inventory): boolean {
  return inventory.backpackSize < BACKPACK_CAPACITY;
}

function purchase(item: Item, target: DropTarget, inventory: Inventory): DropAction | null {
  if (inventory.onions < item.price) return null;
  if (target.kind === "backpack") return hasRoom(inventory) ? { type: "buy", item, target: "backpack" } : null;
  if (target.kind !== "slot" || target.slot !== item.slot) return null;
  return inventory.equipment[item.slot] === null || hasRoom(inventory) ? { type: "buy", item, target: item.slot } : null;
}

export function dropAction({ origin, item }: DragSource, target: DropTarget, inventory: Inventory): DropAction | null {
  if (origin === "shop") return purchase(item, target, inventory);
  if (target.kind === "sell") return { type: "sell", item };
  if (origin === "backpack") return target.kind === "slot" && target.slot === item.slot ? { type: "equip", item } : null;
  return target.kind === "backpack" && hasRoom(inventory) ? { type: "unequip", item } : null;
}

export function isOwned(source: DragSource): boolean {
  return source.origin !== "shop";
}

export type DropHandlers = {
  buy?: (item: Item, target: PurchaseTarget) => void;
  equip: (item: Item) => void;
  unequip: (item: Item) => void;
  sell: (item: Item) => void;
};

export function performDrop(action: DropAction, handlers: DropHandlers): void {
  if (action.type === "buy") handlers.buy?.(action.item, action.target);
  else handlers[action.type](action.item);
}
