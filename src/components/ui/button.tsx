import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-[6px] text-sm font-medium touch-manipulation transition-[color,background-color,border-color,transform] duration-100 active:scale-[0.985] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#9A7B5C] focus-visible:ring-offset-1 disabled:pointer-events-none disabled:opacity-45 cursor-pointer select-none",
  {
    variants: {
      variant: {
        primary:
          "bg-[#111010] text-[#FFFFFF] hover:bg-[#2A2724] border border-[#111010]",
        accent:
          "bg-[#9A7B5C] text-[#FFFFFF] hover:bg-[#82664B] border border-[#9A7B5C]",
        outline:
          "bg-transparent text-[#111010] border border-[#E6E1D9] hover:border-[#111010] hover:bg-[#F2EFEA]",
        outlineDark:
          "bg-transparent text-[#FAF8F5] border border-[#38332E] hover:border-[#FAF8F5] hover:bg-[#252220]",
        ghost:
          "bg-transparent text-[#111010] hover:bg-[#EFECE7] border border-transparent",
        ghostDark:
          "bg-transparent text-[#FAF8F5] hover:bg-[#252220] border border-transparent",
        subtle:
          "bg-[#EFECE7] text-[#111010] border border-[#E6E1D9] hover:bg-[#E6E1D9]",
        danger:
          "bg-[#703932] text-[#FFFFFF] hover:bg-[#5C2E28] border border-[#703932]",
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
