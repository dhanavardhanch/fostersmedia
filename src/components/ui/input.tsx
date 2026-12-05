import * as React from "react";
import { cn } from "@/lib/utils";

export const Input = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement>
>(({ className, type, ...props }, ref) => {
  return (
    <input
      type={type}
      ref={ref}
      className={cn(
        "flex h-11 sm:h-10 w-full rounded-[2px] border border-[#DFD7CA] bg-[#FFFFFF] px-3 py-2 text-[16px] sm:text-sm text-[#0E0C0B] placeholder:text-[#8E8276] transition-colors focus-visible:outline-none focus-visible:border-[#0E0C0B] focus-visible:ring-1 focus-visible:ring-[#8A5A3C]/40 disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      {...props}
    />
  );
});
Input.displayName = "Input";

export const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className, ...props }, ref) => {
  return (
    <textarea
      ref={ref}
      className={cn(
        "flex min-h-[96px] sm:min-h-[88px] w-full rounded-[2px] border border-[#DFD7CA] bg-[#FFFFFF] px-3 py-2.5 sm:py-2 text-[16px] sm:text-sm text-[#0E0C0B] placeholder:text-[#8E8276] transition-colors focus-visible:outline-none focus-visible:border-[#0E0C0B] focus-visible:ring-1 focus-visible:ring-[#8A5A3C]/40 disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      {...props}
    />
  );
});
Textarea.displayName = "Textarea";

export const Select = React.forwardRef<
  HTMLSelectElement,
  React.SelectHTMLAttributes<HTMLSelectElement>
>(({ className, children, ...props }, ref) => {
  return (
    <select
      ref={ref}
      className={cn(
        "flex h-11 sm:h-10 w-full rounded-[2px] border border-[#DFD7CA] bg-[#FFFFFF] px-3 py-2 text-[16px] sm:text-sm text-[#0E0C0B] transition-colors focus-visible:outline-none focus-visible:border-[#0E0C0B] focus-visible:ring-1 focus-visible:ring-[#8A5A3C]/40 disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      {...props}
    >
      {children}
    </select>
  );
});
Select.displayName = "Select";

export const Label = React.forwardRef<
  HTMLLabelElement,
  React.LabelHTMLAttributes<HTMLLabelElement>
>(({ className, ...props }, ref) => (
  <label
    ref={ref}
    className={cn(
      "block text-[11px] font-semibold uppercase tracking-[0.08em] text-[#4E433B] mb-1.5",
      className
    )}
    {...props}
  />
));
Label.displayName = "Label";
