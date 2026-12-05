import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { cn } from "@/lib/utils";
import { TvMark } from "./TvMark";

interface BrandLogoProps {
  variant?: "image" | "monochrome";
  theme?: "light" | "dark";
  href?: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}

export function BrandLogo({
  variant = "monochrome",
  theme = "light",
  href = "/",
  size = "md",
  className,
}: BrandLogoProps) {
  const iconSizes = { sm: 24, md: 30, lg: 40 };
  const imgSizes = { sm: 34, md: 42, lg: 56 };

  const inner =
    variant === "image" ? (
      <span className={cn("inline-flex items-center gap-3", className)}>
        <span
          className={cn(
            "inline-flex items-center justify-center overflow-hidden rounded-[2px]",
            theme === "dark"
              ? "bg-white p-1 border border-[#2E2620]"
              : "bg-white p-0.5 border border-[#DFD7CA]"
          )}
        >
          <Image
            src="/brand/logo.png"
            alt="Fosters Media"
            width={imgSizes[size]}
            height={imgSizes[size]}
            className="object-contain"
            priority
          />
        </span>
        <span className="flex flex-col leading-none">
          <span
            className={cn(
              "font-display tracking-[-0.03em] font-semibold",
              size === "sm" ? "text-base" : size === "lg" ? "text-2xl" : "text-lg",
              theme === "dark" ? "text-[#F7F3EC]" : "text-[#0E0C0B]"
            )}
          >
            fosters media
          </span>
          <span
            className={cn(
              "text-[10px] uppercase tracking-[0.18em] mt-0.5 font-mono",
              theme === "dark" ? "text-[#B6AA9C]" : "text-[#5C4E44]"
            )}
          >
            Creator Agency
          </span>
        </span>
      </span>
    ) : (
      <span
        className={cn(
          "inline-flex items-center gap-2.5",
          theme === "dark" ? "text-[#F7F3EC]" : "text-[#0E0C0B]",
          className
        )}
      >
        <TvMark size={iconSizes[size]} />
        <span
          className={cn(
            "font-display tracking-[-0.03em] font-semibold leading-none",
            size === "sm" ? "text-base" : size === "lg" ? "text-2xl" : "text-xl"
          )}
        >
          fosters media
        </span>
      </span>
    );

  if (!href) return inner;
  return (
    <Link
      href={href}
      className="inline-flex items-center focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#8A5A3C] rounded-[2px]"
    >
      {inner}
    </Link>
  );
}
