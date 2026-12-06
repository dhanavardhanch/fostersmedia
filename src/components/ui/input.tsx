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
        "flex h-11 sm:h-10 w-full rounded-[6px] border border-[#E6E1D9] bg-[#FFFFFF] px-3 py-2 text-[16px] sm:text-sm text-[#111010] placeholder:text-[#857E76] transition-colors focus-visible:outline-none focus-visible:border-[#9A7B5C] focus-visible:ring-1 focus-visible:ring-[#9A7B5C]/30 disabled:cursor-not-allowed disabled:opacity-50",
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
        "flex min-h-[96px] sm:min-h-[88px] w-full rounded-[6px] border border-[#E6E1D9] bg-[#FFFFFF] px-3 py-2.5 sm:py-2 text-[16px] sm:text-sm text-[#111010] placeholder:text-[#857E76] transition-colors focus-visible:outline-none focus-visible:border-[#9A7B5C] focus-visible:ring-1 focus-visible:ring-[#9A7B5C]/30 disabled:cursor-not-allowed disabled:opacity-50",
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
        "flex h-11 sm:h-10 w-full rounded-[6px] border border-[#E6E1D9] bg-[#FFFFFF] px-3 py-2 text-[16px] sm:text-sm text-[#111010] transition-colors focus-visible:outline-none focus-visible:border-[#9A7B5C] focus-visible:ring-1 focus-visible:ring-[#9A7B5C]/30 disabled:cursor-not-allowed disabled:opacity-50",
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
      "block text-[11px] font-medium uppercase tracking-[0.1em] text-[#4A4540] mb-1.5",
      className
    )}
    {...props}
  />
));
Label.displayName = "Label";
