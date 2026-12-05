"use client";

import * as React from "react";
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
  React.useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const widths = {
    md: "sm:max-w-lg",
    lg: "sm:max-w-2xl",
    xl: "sm:max-w-4xl",
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#0E0C0B]/60 p-0 sm:p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className={cn(
          "relative w-full bg-[#FFFFFF] border-t sm:border border-[#DFD7CA] rounded-t-[4px] sm:rounded-[2px] max-h-[92dvh] sm:max-h-[90dvh] flex flex-col animate-enter",
          widths[size]
        )}
      >
        <div className="sm:hidden flex justify-center pt-2.5 pb-1 shrink-0">
          <span className="h-1 w-10 bg-[#DFD7CA] rounded-full" aria-hidden="true" />
        </div>
        <div className="flex items-start justify-between gap-3 border-b border-[#EFE9DF] px-4 py-3.5 sm:px-6 sm:py-4 shrink-0">
          <div className="min-w-0">
            <h2
              id="modal-title"
              className="font-display text-lg sm:text-xl tracking-[-0.02em] text-[#0E0C0B]"
            >
              {title}
            </h2>
            {description ? (
              <p className="mt-0.5 text-xs text-[#6B5F55] leading-relaxed">{description}</p>
            ) : null}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="h-9 w-9 shrink-0 inline-flex items-center justify-center text-[#6B5F55] hover:text-[#0E0C0B] hover:bg-[#EFE9DF] rounded-[2px] cursor-pointer touch-manipulation"
          >
            <X className="h-4 w-4" strokeWidth={1.75} />
          </button>
        </div>
        <div className="p-4 sm:p-6 pb-[calc(1.25rem+env(safe-area-inset-bottom,0px))] sm:pb-6 overflow-y-auto">
          {children}
        </div>
      </div>
    </div>
  );
}
