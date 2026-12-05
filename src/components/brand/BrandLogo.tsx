import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { cn } from "@/lib/utils";

interface BrandLogoProps {
  /** "image" / "monochrome" kept backwards-compatible; always displays the real wolf-in-tuxedo TV mark clearly */
  variant?: "image" | "monochrome" | "lockup";
  theme?: "light" | "dark";
  href?: string;
  size?: "sm" | "md" | "lg";
  showTagline?: boolean;
  className?: string;
}

/**
 * Displays the authentic Fosters Media wolf-in-tuxedo retro TV emblem (/public/brand/logo.png)
 * cropped tightly so the mascot is unmistakable at every size.
 * - On light/cream surfaces: uses `mix-blend-multiply` so the logo sits directly on warm paper with zero white box.
 * - On dark surfaces: frames the emblem inside a crisp warm-ivory `#FFFFFF` tile for razor-sharp contrast.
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
    const dim = size === "lg" ? 180 : size === "sm" ? 96 : 132;
    const lockup = (
      <span
        className={cn(
          "inline-flex items-center justify-center overflow-hidden rounded-[3px]",
          theme === "dark" ? "bg-[#F7F3EC] p-2.5 border border-[#3E332B]" : "",
          className
        )}
      >
        <Image
          src="/brand/logo.png"
          alt="Fosters Media"
          width={dim}
          height={dim}
          className={cn(
            "object-contain select-none",
            theme === "light" ? "mix-blend-multiply" : "mix-blend-multiply"
          )}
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
    sm: "h-10 w-10",
    md: "h-12 w-12",
    lg: "h-14 w-14",
  };
  const imgPx = { sm: 64, md: 80, lg: 96 };
  const wordmarkSize = {
    sm: "text-[17px]",
    md: "text-[20px]",
    lg: "text-[24px]",
  };

  const inner = (
    <span className={cn("inline-flex items-center gap-2.5 sm:gap-3 group", className)}>
      {/* Tight crop centered on the retro TV + wolf in tuxedo (top 72% of logo.png) */}
      <span
        className={cn(
          "relative inline-flex items-center justify-center overflow-hidden shrink-0 transition-transform duration-300 group-hover:scale-[1.04]",
          boxDims[size],
          theme === "dark"
            ? "bg-[#F7F3EC] rounded-[3px] ring-1 ring-[#F7F3EC]/20 shadow-[0_1px_4px_rgba(0,0,0,0.4)]"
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
            "font-display font-semibold tracking-[-0.035em] leading-none truncate",
            wordmarkSize[size],
            theme === "dark" ? "text-[#F7F3EC]" : "text-[#0E0C0B]"
          )}
        >
          fosters media
        </span>
        {showTagline ? (
          <span
            className={cn(
              "text-[9.5px] uppercase tracking-[0.2em] mt-1 font-medium",
              theme === "dark" ? "text-[#B6AA9C]" : "text-[#65594F]"
            )}
          >
            Creator House · IN
          </span>
        ) : null}
      </span>
    </span>
  );

  if (!href) return inner;
  return (
    <Link
      href={href}
      className="inline-flex items-center focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#8A5A3C] rounded-[3px]"
    >
      {inner}
    </Link>
  );
}
