import { act, fireEvent } from "@testing-library/react";
import { TOUCH_HOLD_MS } from "@/modules/character/hooks/useItemDrag";

type PointerKind = "mouse" | "touch";

const POINTER = 1;

export type DragGesture = { hover: (target: Element | null) => void; drop: (target: Element | null) => void };

function aim(target: Element | null) {
  document.elementFromPoint = () => target;
}

export async function startDrag(source: Element, pointerType: PointerKind = "mouse"): Promise<DragGesture> {
  aim(null);
  fireEvent.pointerDown(source, { button: 0, pointerId: POINTER, pointerType, clientX: 200, clientY: 300 });
  if (pointerType === "touch") {
    await act(() => new Promise((resolve) => setTimeout(resolve, TOUCH_HOLD_MS + 20)));
  }

  const move = (target: Element | null) => {
    aim(target);
    fireEvent.pointerMove(window, { pointerId: POINTER, pointerType, clientX: 240, clientY: 360 });
  };

  return {
    hover: move,
    drop: (target) => {
      move(target);
      aim(target);
      fireEvent.pointerUp(window, { pointerId: POINTER, pointerType, clientX: 240, clientY: 360 });
    },
  };
}

export async function dragItem(source: Element, target: Element | null, pointerType: PointerKind = "mouse") {
  const gesture = await startDrag(source, pointerType);
  gesture.drop(target);
}
