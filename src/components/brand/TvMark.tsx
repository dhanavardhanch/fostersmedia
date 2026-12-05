import * as React from "react";
import { cn } from "@/lib/utils";

interface TvMarkProps extends React.SVGProps<SVGSVGElement> {
  size?: number;
}

/**
 * Clean monochrome vector mark derived from the Fosters Media retro TV silhouette.
 * Uses currentColor exclusively (no terracotta outside /public/brand/logo.png).
 */
export function TvMark({ size = 28, className, ...props }: TvMarkProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 120 112"
      width={size}
      height={Math.round((size * 112) / 120)}
      fill="none"
      aria-hidden="true"
      className={cn("shrink-0", className)}
      {...props}
    >
      <path d="M46 10L54.5 34L60 32.2L51.5 8.2L46 10Z" fill="currentColor" />
      <path d="M74 10L65.5 34L60 32.2L68.5 8.2L74 10Z" fill="currentColor" />
      <path
        d="M18 35L32 23H98L108 35V95L94 108V39H18V35Z"
        fill="currentColor"
      />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M14 44H90V108H14V44ZM37 51C26.5 51 21 58.5 21 76C21 93.5 26.5 101 37 101H67C77.5 101 83 93.5 83 76C83 58.5 77.5 51 67 51H37Z"
        fill="currentColor"
      />
    </svg>
  );
}
