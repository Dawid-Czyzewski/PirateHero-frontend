"use client";

import { useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { useDialog } from "@/lib/ui/useDialog";

type ModalProps = {
  labelledBy: string;
  onClose: () => void;
  className?: string;
  children: ReactNode;
};

const BACKDROP = [
  "fixed inset-0 z-[90] grid place-items-center overflow-y-auto bg-black/75 p-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] backdrop-blur-[2px]",
  "[--k:calc(min(100vw,560px)/720)] desk:[--k:clamp(0.8px,calc(100vw/1440),1.1px)]",
].join(" ");

export function Modal({ labelledBy, onClose, className = "", children }: ModalProps) {
  const backdrop = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);

  useDialog(backdrop, panel, onClose);

  return createPortal(
    <div
      ref={backdrop}
      className={BACKDROP}
      data-testid="modal-backdrop"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div ref={panel} role="dialog" aria-modal="true" aria-labelledby={labelledBy} tabIndex={-1} className={`relative outline-none ${className}`}>
        {children}
      </div>
    </div>,
    document.body,
  );
}
