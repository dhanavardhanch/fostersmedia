import * as React from "react";
import { PageTransition } from "@/components/site/MotionPrimitives";

export default function SiteTemplate({ children }: { children: React.ReactNode }) {
  return <PageTransition>{children}</PageTransition>;
}
