import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-[2px] text-sm font-medium touch-manipulation transition-[color,background-color,border-color,transform] duration-100 active:scale-[0.985] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#8A5A3C] focus-visible:ring-offset-1 disabled:pointer-events-none disabled:opacity-45 cursor-pointer select-none",
  {
    variants: {
      variant: {
        primary:
          "bg-[#0E0C0B] text-[#F7F3EC] hover:bg-[#3B2418] border border-[#0E0C0B]",
        accent:
          "bg-[#8A5A3C] text-[#FFFFFF] hover:bg-[#73492F] border border-[#8A5A3C]",
        outline:
          "bg-transparent text-[#0E0C0B] border border-[#DFD7CA] hover:border-[#0E0C0B] hover:bg-[#EFE9DF]",
        outlineDark:
          "bg-transparent text-[#F7F3EC] border border-[#4A3D34] hover:border-[#F7F3EC] hover:bg-[#1E1916]",
        ghost:
          "bg-transparent text-[#0E0C0B] hover:bg-[#EFE9DF] border border-transparent",
        ghostDark:
          "bg-transparent text-[#F7F3EC] hover:bg-[#241E1A] border border-transparent",
        subtle:
          "bg-[#EFE9DF] text-[#0E0C0B] border border-[#DFD7CA] hover:bg-[#E5DDD0]",
        danger:
          "bg-[#6B3A31] text-[#FFFFFF] hover:bg-[#572E26] border border-[#6B3A31]",
      },
      size: {
        sm: "h-9 sm:h-8 px-3 text-xs tracking-wide",
        md: "h-11 sm:h-10 px-4 text-sm",
        lg: "h-12 px-6 text-sm tracking-wide",
        icon: "h-10 w-10 sm:h-9 sm:w-9 p-0",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(buttonVariants({ variant, size, className }))}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { buttonVariants };
