"use client";

import { useCallback, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent, type RefObject } from "react";
import { DESK_QUERY, MOBILE_BOTTOM_BAR } from "@/lib/ui/tooltipPosition";
import {
  dropAction,
  isSourcePlace,
  parseTargetKey,
  targetKey,
  type DragSource,
  type DropAction,
  type DropTarget,
  type Inventory,
} from "@/modules/character/itemDrag";

export const DROP_TARGET_ATTRIBUTE = "data-drop-target";

export const MOUSE_DRAG_DISTANCE = 6;

export const TOUCH_HOLD_MS = 300;

const TOUCH_SLOP = 10;

export const AUTO_SCROLL_TOP = 64;

const AUTO_SCROLL_DESK_BOTTOM = 24;

const AUTO_SCROLL_STEP = 14;

export type DropState = "idle" | "valid" | "invalid";

export type ItemDragState = { source: DragSource; over: DropTarget | null };

export type ItemDragSession = {
  drag: ItemDragState | null;
  ghostRef: RefObject<HTMLDivElement | null>;
  pointerDown: (source: DragSource, event: ReactPointerEvent<HTMLElement>) => void;
  dropState: (target: DropTarget) => DropState;
};

type Gesture = { pointerId: number; touch: boolean; active: boolean; timer: number | null; release: () => void };

function targetAt(x: number, y: number): DropTarget | null {
  const key = document.elementFromPoint(x, y)?.closest(`[${DROP_TARGET_ATTRIBUTE}]`)?.getAttribute(DROP_TARGET_ATTRIBUTE);
  return key ? parseTargetKey(key) : null;
}

function sameTarget(first: DropTarget | null, second: DropTarget | null): boolean {
  return (first ? targetKey(first) : null) === (second ? targetKey(second) : null);
}

function autoScrollStep(y: number): number {
  const desk = typeof window.matchMedia === "function" && window.matchMedia(DESK_QUERY).matches;
  if (y < AUTO_SCROLL_TOP) return -AUTO_SCROLL_STEP;
  if (y > window.innerHeight - (desk ? AUTO_SCROLL_DESK_BOTTOM : MOBILE_BOTTOM_BAR)) return AUTO_SCROLL_STEP;
  return 0;
}

function swallowNextClick() {
  const swallow = (event: MouseEvent) => {
    event.preventDefault();
    event.stopPropagation();
  };
  window.addEventListener("click", swallow, { capture: true, once: true });
  window.setTimeout(() => window.removeEventListener("click", swallow, { capture: true }), 0);
}

export function useItemDrag(inventory: Inventory, onDrop: (action: DropAction) => void): ItemDragSession {
  const [drag, setDrag] = useState<ItemDragState | null>(null);
  const ghostRef = useRef<HTMLDivElement | null>(null);
  const gesture = useRef<Gesture | null>(null);
  const latest = useRef({ inventory, onDrop });

  useEffect(() => {
    latest.current = { inventory, onDrop };
  }, [inventory, onDrop]);

  const moveGhost = useCallback((x: number, y: number) => {
    const ghost = ghostRef.current;
    if (ghost) ghost.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%)`;
  }, []);

  const finish = useCallback(() => {
    const current = gesture.current;
    if (!current) return;
    if (current.timer !== null) window.clearTimeout(current.timer);
    current.release();
    gesture.current = null;
    delete document.body.dataset.itemDrag;
    setDrag(null);
  }, []);

  useEffect(() => finish, [finish]);

  const pointerDown = useCallback(
    (source: DragSource, event: ReactPointerEvent<HTMLElement>) => {
      if (event.button !== 0 || gesture.current) return;
      const touch = event.pointerType !== "mouse";
      const startX = event.clientX;
      const startY = event.clientY;
      const pointer = { x: startX, y: startY };
      let frame = 0;

      const hover = () => {
        const over = targetAt(pointer.x, pointer.y);
        setDrag((previous) => (previous && !sameTarget(previous.over, over) ? { ...previous, over } : previous));
      };

      const autoScroll = () => {
        const step = autoScrollStep(pointer.y);
        if (step !== 0) {
          window.scrollBy(0, step);
          hover();
        }
        frame = window.requestAnimationFrame(autoScroll);
      };

      const begin = (x: number, y: number) => {
        const current = gesture.current;
        if (!current || current.active) return;
        current.active = true;
        current.timer = null;
        document.body.dataset.itemDrag = "";
        moveGhost(x, y);
        setDrag({ source, over: null });
        frame = window.requestAnimationFrame(autoScroll);
      };

      const onMove = (move: PointerEvent) => {
        const current = gesture.current;
        if (!current || move.pointerId !== current.pointerId) return;
        if (!current.active) {
          const distance = Math.hypot(move.clientX - startX, move.clientY - startY);
          if (touch) {
            if (distance > TOUCH_SLOP) finish();
            return;
          }
          if (distance < MOUSE_DRAG_DISTANCE) return;
          begin(move.clientX, move.clientY);
        }
        pointer.x = move.clientX;
        pointer.y = move.clientY;
        moveGhost(pointer.x, pointer.y);
        hover();
      };

      const onUp = (up: PointerEvent) => {
        const current = gesture.current;
        if (!current || up.pointerId !== current.pointerId) return;
        const target = current.active ? targetAt(up.clientX, up.clientY) : null;
        if (current.active) swallowNextClick();
        finish();
        const action = target ? dropAction(source, target, latest.current.inventory) : null;
        if (action) latest.current.onDrop(action);
      };

      const onKey = (key: KeyboardEvent) => {
        if (key.key === "Escape") finish();
      };
      const onTouchMove = (move: TouchEvent) => {
        if (gesture.current?.active) move.preventDefault();
      };
      const onContextMenu = (menu: Event) => {
        if (gesture.current?.touch) menu.preventDefault();
      };

      window.addEventListener("pointermove", onMove);
      window.addEventListener("pointerup", onUp);
      window.addEventListener("pointercancel", finish);
      window.addEventListener("keydown", onKey);
      window.addEventListener("touchmove", onTouchMove, { passive: false });
      window.addEventListener("contextmenu", onContextMenu);

      gesture.current = {
        pointerId: event.pointerId,
        touch,
        active: false,
        timer: touch ? window.setTimeout(() => begin(startX, startY), TOUCH_HOLD_MS) : null,
        release: () => {
          window.cancelAnimationFrame(frame);
          window.removeEventListener("pointermove", onMove);
          window.removeEventListener("pointerup", onUp);
          window.removeEventListener("pointercancel", finish);
          window.removeEventListener("keydown", onKey);
          window.removeEventListener("touchmove", onTouchMove);
          window.removeEventListener("contextmenu", onContextMenu);
        },
      };
    },
    [finish, moveGhost],
  );

  const dropState = useCallback(
    (target: DropTarget): DropState => {
      if (!drag || isSourcePlace(drag.source, target)) return "idle";
      return dropAction(drag.source, target, inventory) ? "valid" : "invalid";
    },
    [drag, inventory],
  );

  return { drag, ghostRef, pointerDown, dropState };
}
