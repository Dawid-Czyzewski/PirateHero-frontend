"use client";

import type { ReactNode } from "react";
import { createPortal } from "react-dom";
import { useHydrated } from "@/lib/useHydrated";
import { useTooltip, type TooltipTriggerProps } from "@/lib/ui/useTooltip";

type TooltipProps = {
  content: ReactNode;
  children: (trigger: TooltipTriggerProps) => ReactNode;
  onOpenChange?: (open: boolean) => void;
};

const BOX =
  "pointer-events-auto fixed z-[80] in-data-item-drag:hidden w-max max-w-[min(20rem,calc(100vw-1rem))] rounded-sm border border-gold/40 bg-[#0b0b0f]/95 px-3 py-2 font-cond text-sm text-white shadow-[0_8px_24px_rgb(0_0_0/0.7)]";

export function Tooltip({ content, children, onOpenChange }: TooltipProps) {
  const hydrated = useHydrated();
  const { id, open, placement, tooltipRef, trigger } = useTooltip(onOpenChange);
  const visible = open && placement !== null;

  return (
    <>
      {children(trigger)}
      {hydrated
        ? createPortal(
            <div
              ref={tooltipRef}
              id={id}
              role="tooltip"
              hidden={!open}
              className={`${BOX} ${visible ? "visible" : "invisible"}`}
              style={placement ? { top: placement.top, left: placement.left } : { top: 0, left: 0 }}
            >
              {content}
            </div>,
            document.body,
          )
        : null}
    </>
  );
}
