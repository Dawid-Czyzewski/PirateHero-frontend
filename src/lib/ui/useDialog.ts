"use client";

import { useEffect, useEffectEvent, type RefObject } from "react";

const FOCUSABLE = "a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex='-1'])";

const INITIAL_FOCUS = "[data-initial-focus]";

function focusableIn(container: HTMLElement): HTMLElement[] {
  return [...container.querySelectorAll<HTMLElement>(FOCUSABLE)];
}

function silenceBackground(dialogRoot: HTMLElement): () => void {
  const silenced = [...document.body.children].filter(
    (element): element is HTMLElement => element instanceof HTMLElement && element !== dialogRoot && !element.inert,
  );
  silenced.forEach((element) => {
    element.inert = true;
  });
  document.documentElement.classList.add("overflow-hidden");
  return () => {
    silenced.forEach((element) => {
      element.inert = false;
    });
    document.documentElement.classList.remove("overflow-hidden");
  };
}

function trapTab(event: KeyboardEvent, container: HTMLElement) {
  const nodes = focusableIn(container);
  const first = nodes[0];
  const last = nodes[nodes.length - 1];
  if (!first || !last) {
    event.preventDefault();
    return;
  }
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
}

export function useDialog(root: RefObject<HTMLElement | null>, panel: RefObject<HTMLElement | null>, onClose: () => void) {
  const close = useEffectEvent(onClose);

  useEffect(() => {
    const dialogRoot = root.current;
    const container = panel.current;
    if (!dialogRoot || !container) return;

    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const restoreBackground = silenceBackground(dialogRoot);
    (container.querySelector<HTMLElement>(INITIAL_FOCUS) ?? focusableIn(container)[0] ?? container).focus();

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        close();
      } else if (event.key === "Tab") {
        trapTab(event, container);
      }
    };
    document.addEventListener("keydown", onKey);

    return () => {
      document.removeEventListener("keydown", onKey);
      restoreBackground();
      if (previousFocus && document.contains(previousFocus)) previousFocus.focus();
    };
  }, [root, panel]);
}
