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
            background: "#0E0C0B",
            color: "#F7F3EC",
            border: "1px solid #3B2418",
            borderRadius: "2px",
            fontFamily: "var(--font-jakarta), system-ui, sans-serif",
            fontSize: "13px",
          },
        }}
      />
    </MotionConfig>
  );
}
