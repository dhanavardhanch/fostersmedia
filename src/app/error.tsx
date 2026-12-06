"use client";

import * as React from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="min-h-screen bg-[#F4F3EF] flex items-center justify-center p-6">
      <div className="max-w-md w-full bg-[#FFFFFF] border border-[#DFDDD6] p-8 rounded-[2px] space-y-4">
        <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#6B3A31]">
          Unexpected Error
        </p>
        <h1 className="font-display text-2xl tracking-[-0.02em] text-[#0D0D0C]">
          Something went wrong while loading this view.
        </h1>
        <p className="text-xs text-[#6B5F55] leading-relaxed">
          {error.message || "Please retry or return to the homepage."}
        </p>
        <div className="flex gap-3 pt-2">
          <Button variant="primary" size="sm" onClick={() => reset()}>
            Try again
          </Button>
          <Link
            href="/"
            className="h-8 px-3 inline-flex items-center text-xs border border-[#DFDDD6] rounded-[2px] hover:bg-[#EBE9E3]"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}
