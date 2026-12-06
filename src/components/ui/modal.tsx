"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  size?: "md" | "lg" | "xl";
  children: React.ReactNode;
}

export function Modal({
  open,
  onClose,
  title,
  description,
  size = "md",
  children,
}: ModalProps) {
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  React.useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose]);

  if (!open || !mounted) return null;

  const widths = {
    md: "sm:max-w-lg",
    lg: "sm:max-w-2xl",
    xl: "sm:max-w-4xl",
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[80] flex items-end sm:items-center justify-center bg-[#111010]/65 backdrop-blur-[2px] p-0 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className={cn(
          "relative w-full bg-[#FFFFFF] border-t sm:border border-[#E6E1D9] rounded-t-[14px] sm:rounded-[12px] shadow-[0_24px_64px_rgba(17,16,16,0.32)] max-h-[92dvh] sm:max-h-[88dvh] flex flex-col animate-enter",
          widths[size]
        )}
      >
        <div className="sm:hidden flex justify-center pt-2.5 pb-1 shrink-0">
          <span className="h-1 w-10 bg-[#E6E1D9] rounded-full" aria-hidden="true" />
        </div>
        <div className="flex items-start justify-between gap-3 border-b border-[#F0ECE5] px-4 py-3.5 sm:px-6 sm:py-4 shrink-0">
          <div className="min-w-0">
            <h2
              id="modal-title"
              className="font-display font-normal text-lg sm:text-xl tracking-[-0.02em] text-[#111010]"
            >
              {title}
            </h2>
            {description ? (
              <p className="mt-0.5 text-xs text-[#68625B] leading-relaxed">{description}</p>
            ) : null}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="h-9 w-9 shrink-0 inline-flex items-center justify-center text-[#68625B] hover:text-[#111010] hover:bg-[#F0ECE5] rounded-full cursor-pointer touch-manipulation transition-colors"
          >
            <X className="h-4 w-4" strokeWidth={1.75} />
          </button>
        </div>
        <div className="p-4 sm:p-6 pb-[calc(1.25rem+env(safe-area-inset-bottom,0px))] sm:pb-6 overflow-y-auto">
          {children}
        </div>
      </div>
    </div>,
    document.body
  );
}
