"use client";

import { useCallback, useEffect, useEffectEvent, useId, useLayoutEffect, useRef, useState, type PointerEvent } from "react";
import { DESK_QUERY, MOBILE_BOTTOM_BAR, placeTooltip, type Placement } from "@/lib/ui/tooltipPosition";

export type TooltipTriggerProps = {
  ref: (element: HTMLElement | null) => void;
  "aria-describedby": string;
  onMouseEnter: () => void;
  onMouseLeave: () => void;
  onFocus: () => void;
  onBlur: () => void;
  onPointerUp: (event: PointerEvent<HTMLElement>) => void;
};

export type TooltipSession = {
  id: string;
  open: boolean;
  placement: Placement | null;
  tooltipRef: (element: HTMLElement | null) => void;
  trigger: TooltipTriggerProps;
};

export function useTooltip(onOpenChange?: (open: boolean) => void): TooltipSession {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [placement, setPlacement] = useState<Placement | null>(null);
  const triggerElement = useRef<HTMLElement | null>(null);
  const tooltipElement = useRef<HTMLElement | null>(null);

  const openChange = useRef(onOpenChange);

  useEffect(() => {
    openChange.current = onOpenChange;
  }, [onOpenChange]);

  const show = useCallback(() => {
    setOpen(true);
    openChange.current?.(true);
  }, []);
  const hide = useCallback(() => {
    setOpen(false);
    setPlacement(null);
    openChange.current?.(false);
  }, []);
  const close = useEffectEvent(hide);

  useLayoutEffect(() => {
    const anchor = triggerElement.current;
    const tooltip = tooltipElement.current;
    if (!open || !anchor || !tooltip) return;
    const box = anchor.getBoundingClientRect();
    const desk = typeof window.matchMedia === "function" && window.matchMedia(DESK_QUERY).matches;
    const bottomReserve = desk ? 0 : MOBILE_BOTTOM_BAR;
    setPlacement(
      placeTooltip(
        { top: box.top, left: box.left, width: box.width, height: box.height },
        { width: tooltip.offsetWidth, height: tooltip.offsetHeight },
        { width: window.innerWidth, height: window.innerHeight, bottomReserve },
      ),
    );
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };
    const onPointerDown = (event: globalThis.PointerEvent) => {
      const target = event.target instanceof Node ? event.target : null;
      if (target && (triggerElement.current?.contains(target) || tooltipElement.current?.contains(target))) return;
      close();
    };
    const onScroll = () => close();
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("scroll", onScroll, true);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("scroll", onScroll, true);
    };
  }, [open]);

  const trigger: TooltipTriggerProps = {
    ref: useCallback((element: HTMLElement | null) => {
      triggerElement.current = element;
    }, []),
    "aria-describedby": id,
    onMouseEnter: show,
    onMouseLeave: hide,
    onFocus: show,
    onBlur: hide,
    onPointerUp: useCallback(
      (event: PointerEvent<HTMLElement>) => {
        if (event.pointerType === "touch") show();
      },
      [show],
    ),
  };

  const tooltipRef = useCallback((element: HTMLElement | null) => {
    tooltipElement.current = element;
  }, []);

  return { id, open, placement, tooltipRef, trigger };
}
