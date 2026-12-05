import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-[2px] border px-2 py-0.5 text-[11px] font-medium uppercase tracking-[0.06em] whitespace-nowrap",
  {
    variants: {
      variant: {
        neutral: "bg-[#ECE7DF] text-[#4B413A] border-[#D7CFC3]",
        ink: "bg-[#0E0C0B] text-[#F7F3EC] border-[#0E0C0B]",
        cocoa: "bg-[#3B2418] text-[#F7F3EC] border-[#3B2418]",
        ok: "bg-[#EBF0EA] text-[#344B32] border-[#CBD6C9]",
        warn: "bg-[#F4EFE4] text-[#6E5329] border-[#DDD2BC]",
        danger: "bg-[#F2EAE7] text-[#6B3A31] border-[#DAC6C0]",
        outline: "bg-transparent text-[#4B413A] border-[#DFD7CA]",
      },
    },
    defaultVariants: {
      variant: "neutral",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export function statusToBadgeVariant(
  status: string
): "ok" | "warn" | "danger" | "neutral" | "ink" {
  const s = status.toLowerCase();
  if (["active", "approved", "paid", "completed", "converted", "verified", "accepted"].includes(s)) {
    return "ok";
  }
  if (["pending", "submitted", "scheduled", "needs_changes", "invited", "paused", "contacted", "qualified"].includes(s)) {
    return "warn";
  }
  if (["rejected", "failed", "blocked", "cancelled", "dropped", "overdue"].includes(s)) {
    return "danger";
  }
  if (["draft", "new", "archived"].includes(s)) {
    return "neutral";
  }
  return "neutral";
}

export function formatStatusLabel(status: string): string {
  return status.replace(/_/g, " ");
}
