import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { cn } from "@/lib/utils";

interface BrandLogoProps {
  variant?: "image" | "monochrome" | "lockup";
  theme?: "light" | "dark";
  href?: string;
  size?: "sm" | "md" | "lg";
  showTagline?: boolean;
  className?: string;
}

/**
 * Clean, high-clarity Fosters Media logo using the official wolf-in-tuxedo retro TV mark
 * (/public/brand/logo.png). Tightly cropped so the mascot icon stands out clearly beside
 * the modern `fosters media` wordmark without tiny duplicate text at the bottom edge.
 */
export function BrandLogo({
  variant = "image",
  theme = "light",
  href = "/",
  size = "md",
  showTagline = false,
  className,
}: BrandLogoProps) {
  if (variant === "lockup") {
    const dim = size === "lg" ? 200 : size === "sm" ? 104 : 144;
    const lockup = (
      <span
        className={cn(
          "inline-flex items-center justify-center overflow-hidden rounded-[6px]",
          theme === "dark" ? "bg-[#FFFFFF] p-3 shadow-sm" : "",
          className
        )}
      >
        <Image
          src="/brand/logo.png"
          alt="Fosters Media"
          width={dim}
          height={dim}
          className="object-contain select-none mix-blend-multiply"
          priority
        />
      </span>
    );
    if (!href) return lockup;
    return (
      <Link href={href} className="inline-flex items-center focus-visible:outline-none">
        {lockup}
      </Link>
    );
  }

  const boxDims = {
    sm: "h-9 w-9",
    md: "h-11 w-11",
    lg: "h-13 w-13",
  };
  const imgPx = { sm: 64, md: 80, lg: 96 };
  const wordmarkSize = {
    sm: "text-[16px]",
    md: "text-[19px]",
    lg: "text-[23px]",
  };

  const inner = (
    <span className={cn("inline-flex items-center gap-2.5 sm:gap-3 group", className)}>
      <span
        className={cn(
          "relative inline-flex items-center justify-center overflow-hidden shrink-0 transition-transform duration-300 group-hover:scale-[1.04]",
          boxDims[size],
          theme === "dark"
            ? "bg-[#FFFFFF] rounded-[6px] ring-1 ring-white/15 shadow-[0_2px_10px_rgba(0,0,0,0.35)]"
            : "bg-transparent"
        )}
      >
        <Image
          src="/brand/logo.png"
          alt="Fosters Media emblem"
          width={imgPx[size]}
          height={imgPx[size]}
          className="w-full h-full object-cover object-top scale-[1.46] translate-y-[16%] select-none mix-blend-multiply"
          priority
        />
      </span>

      <span className="flex flex-col leading-none min-w-0">
        <span
          className={cn(
            "font-display font-medium tracking-[-0.025em] leading-none truncate",
            wordmarkSize[size],
            theme === "dark" ? "text-[#FFFFFF]" : "text-[#111010]"
          )}
        >
          fosters media
        </span>
        {showTagline ? (
          <span
            className={cn(
              "text-[9.5px] uppercase tracking-[0.2em] mt-1 font-medium",
              theme === "dark" ? "text-white/60" : "text-[#68625B]"
            )}
          >
            Creator Campaigns
          </span>
        ) : null}
      </span>
    </span>
  );

  if (!href) return inner;
  return (
    <Link
      href={href}
      className="inline-flex items-center focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#9A7B5C] rounded-[4px]"
    >
      {inner}
    </Link>
  );
}
