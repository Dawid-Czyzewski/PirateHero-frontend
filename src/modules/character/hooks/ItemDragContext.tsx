"use client";

import { createContext, useContext, type DragEvent, type PointerEvent } from "react";
import { DROP_TARGET_ATTRIBUTE, type DropState, type ItemDragSession } from "@/modules/character/hooks/useItemDrag";
import { sameDragSource, targetKey, type DragSource, type DropTarget } from "@/modules/character/itemDrag";

export const ItemDragContext = createContext<ItemDragSession | null>(null);

export function useItemDragSession(): ItemDragSession | null {
  return useContext(ItemDragContext);
}

export type DragSourceProps = {
  onPointerDown?: (event: PointerEvent<HTMLElement>) => void;
  onDragStart?: (event: DragEvent<HTMLElement>) => void;
  "data-dragging"?: true;
};

export type DropTargetProps = { [DROP_TARGET_ATTRIBUTE]?: string; "data-drop"?: DropState; "data-over"?: true };

export function useDragSource(source: DragSource | null): DragSourceProps {
  const session = useItemDragSession();
  if (!session || !source) return {};
  return {
    onPointerDown: (event) => session.pointerDown(source, event),
    onDragStart: (event) => event.preventDefault(),
    "data-dragging": session.drag && sameDragSource(session.drag.source, source) ? true : undefined,
  };
}

export function useDropTarget(target: DropTarget | null): DropTargetProps {
  const session = useItemDragSession();
  if (!session || !target) return {};
  const key = targetKey(target);
  const over = session.drag?.over ? targetKey(session.drag.over) === key : false;
  return { [DROP_TARGET_ATTRIBUTE]: key, "data-drop": session.dropState(target), "data-over": over ? true : undefined };
}
