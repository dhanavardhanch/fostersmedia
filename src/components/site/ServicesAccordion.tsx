"use client";

import * as React from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Plus, Minus } from "lucide-react";
import { EDITORIAL_EASE } from "@/components/site/MotionPrimitives";
import type { SiteContentConfig } from "@/content/site";
import { cn } from "@/lib/utils";

export function ServicesAccordion({
  services,
}: {
  services: SiteContentConfig["services"];
}) {
  const [openSlug, setOpenSlug] = React.useState<string>(services[0]?.slug || "");

  return (
    <div className="border-t border-[#0E0C0B]/20 divide-y divide-[#0E0C0B]/15">
      {services.map((service) => {
        const isOpen = openSlug === service.slug;
        return (
          <div key={service.slug} className="group">
            <button
              type="button"
              onClick={() => setOpenSlug(isOpen ? "" : service.slug)}
              aria-expanded={isOpen}
              className="w-full py-6 sm:py-8 text-left flex items-start sm:items-center justify-between gap-4 cursor-pointer touch-manipulation transition-colors"
            >
              <div className="flex items-baseline gap-4 sm:gap-7 min-w-0">
                <span
                  className={cn(
                    "font-editorial italic text-xl sm:text-2xl shrink-0 transition-colors duration-200",
                    isOpen ? "text-[#8A5A3C]" : "text-[#65594F] group-hover:text-[#0E0C0B]"
                  )}
                >
                  {service.number}
                </span>
                <div className="min-w-0">
                  <h3 className="font-display text-xl sm:text-[28px] font-medium tracking-[-0.03em] text-[#0E0C0B] leading-tight transition-transform duration-300 group-hover:translate-x-1">
                    {service.title}
                  </h3>
                  <span className="mt-1 inline-block text-[11px] uppercase tracking-[0.14em] text-[#65594F] sm:hidden">
                    {service.typicalTimeline}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-5 shrink-0 pt-1 sm:pt-0">
                <span className="hidden sm:inline text-[11px] uppercase tracking-[0.14em] text-[#65594F]">
                  {service.typicalTimeline}
                </span>
                <span
                  className={cn(
                    "h-8 w-8 rounded-full border inline-flex items-center justify-center transition-colors duration-200",
                    isOpen
                      ? "bg-[#0E0C0B] text-[#F7F3EC] border-[#0E0C0B]"
                      : "border-[#0E0C0B]/25 text-[#0E0C0B] group-hover:border-[#0E0C0B]"
                  )}
                >
                  {isOpen ? (
                    <Minus className="h-3.5 w-3.5" strokeWidth={1.75} />
                  ) : (
                    <Plus className="h-3.5 w-3.5" strokeWidth={1.75} />
                  )}
                </span>
              </div>
            </button>

            <AnimatePresence initial={false}>
              {isOpen ? (
                <motion.div
                  key="content"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.34, ease: EDITORIAL_EASE }}
                  className="overflow-hidden"
                >
                  <div className="pb-7 sm:pb-9 pl-8 sm:pl-14 pr-2 grid grid-cols-1 md:grid-cols-12 gap-5 sm:gap-8">
                    <p className="md:col-span-6 text-sm sm:text-[15px] text-[#3A312A] leading-relaxed">
                      {service.summary}
                    </p>
                    <div className="md:col-span-6 space-y-4">
                      <ul className="space-y-1.5 text-xs sm:text-[13px] text-[#4E433B]">
                        {service.deliverables.slice(0, 4).map((d) => (
                          <li key={d} className="flex items-start gap-2.5">
                            <span className="mt-2 h-1 w-1 rounded-full bg-[#8A5A3C] shrink-0" />
                            <span>{d}</span>
                          </li>
                        ))}
                      </ul>
                      <Link
                        href="/contact"
                        className="group/lnk inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#0E0C0B] border-b border-[#0E0C0B] pb-0.5 hover:text-[#8A5A3C] hover:border-[#8A5A3C] transition-colors"
                      >
                        Request brief for this{" "}
                        <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover/lnk:translate-x-0.5 group-hover/lnk:-translate-y-0.5" />
                      </Link>
                    </div>
                  </div>
                </motion.div>
              ) : null}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}
