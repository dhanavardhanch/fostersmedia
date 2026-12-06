"use client";

import * as React from "react";
import { MotionConfig } from "framer-motion";
import { Toaster } from "sonner";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      {children}
      <Toaster
        position="bottom-right"
        mobileOffset={{ bottom: 76, left: 12, right: 12 }}
        toastOptions={{
          style: {
            background: "#111010",
            color: "#FAF8F5",
            border: "1px solid #2C2926",
            borderRadius: "4px",
            fontFamily: "var(--font-manrope), system-ui, sans-serif",
            fontSize: "13px",
          },
        }}
      />
    </MotionConfig>
  );
}
