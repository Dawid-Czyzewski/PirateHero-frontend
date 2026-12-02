"use client";

import { useEffect, useEffectEvent, type RefObject } from "react";

export function usePopover(panel: RefObject<HTMLElement | null>, onClose: () => void) {
  const close = useEffectEvent(onClose);

  useEffect(() => {
    const container = panel.current;
    if (!container) return;

    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    (container.querySelector<HTMLElement>("button:not([disabled])") ?? container).focus();

    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      close();
    };
    document.addEventListener("keydown", onKey);

    return () => {
      document.removeEventListener("keydown", onKey);
      if (previousFocus && document.contains(previousFocus)) previousFocus.focus();
    };
  }, [panel]);
}
