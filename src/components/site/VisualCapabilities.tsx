"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { getEditorialService, type ServiceItem } from "@/content/site";
import { cn } from "@/lib/utils";
import { EDITORIAL_EASE } from "@/components/site/MotionPrimitives";

const CAPABILITY_PHOTOS = [
  { src: "/images/work-event.jpg", pos: "object-[56%_center]" },
  { src: "/images/hero-visit.jpg", pos: "object-[68%_center]" },
  { src: "/images/work-coffee.jpg", pos: "object-center" },
  { src: "/images/work-boutique.jpg", pos: "object-[46%_center]" },
  { src: "/images/work-dining.jpg", pos: "object-center" },
];

export function VisualCapabilities({ services }: { services: ServiceItem[] }) {
  const prefersReduced = useReducedMotion();
  const [activeIdx, setActiveIdx] = React.useState(0);

  const items = React.useMemo(
    () => services.map((s) => getEditorialService(s)),
    [services]
  );

  if (!items.length) return null;

  const activeService = items[activeIdx] ?? items[0];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
      {/* Interactive capability rows */}
      <div className="lg:col-span-6 divide-y divide-[#E6E1D9] border-y border-[#E6E1D9]">
        {items.map((service, idx) => {
          const isActive = idx === activeIdx;
          const rowPhoto = CAPABILITY_PHOTOS[idx % CAPABILITY_PHOTOS.length];

          return (
            <div
              key={service.slug}
              onMouseEnter={() => setActiveIdx(idx)}
              className="py-5 sm:py-6"
            >
              <button
                type="button"
                onClick={() => setActiveIdx(idx)}
                aria-expanded={isActive}
                className="w-full flex items-center justify-between gap-4 text-left cursor-pointer group focus-visible:outline-none"
              >
                <h3
                  className={cn(
                    "font-display font-light text-2xl sm:text-[28px] leading-[1.15] tracking-[-0.02em] transition-colors duration-200",
                    isActive
                      ? "text-[#111010]"
                      : "text-[#8C847B] group-hover:text-[#111010]"
                  )}
                >
                  {service.title}
                </h3>
                <ArrowUpRight
                  className={cn(
                    "h-5 w-5 shrink-0 transition-all duration-200",
                    isActive
                      ? "text-[#111010] translate-x-0.5 -translate-y-0.5"
                      : "text-[#BEB7AE] group-hover:text-[#111010]"
                  )}
                />
              </button>

              <AnimatePresence initial={false}>
                {isActive ? (
                  <motion.div
                    key={`${service.slug}-body`}
                    initial={prefersReduced ? false : { height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={prefersReduced ? undefined : { height: 0, opacity: 0 }}
                    transition={{ duration: 0.28, ease: EDITORIAL_EASE }}
                    className="overflow-hidden"
                  >
                    <div className="pt-3.5 space-y-4">
                      <p className="text-[14.5px] sm:text-[15px] text-[#5A544E] leading-relaxed max-w-lg">
                        {service.summary}
                      </p>

                      <div className="flex flex-wrap gap-2">
                        {service.deliverables.map((item) => (
                          <span
                            key={item}
                            className="px-3 py-1 rounded-full bg-[#EFECE7] text-[#3F3B36] text-[11.5px] leading-snug"
                          >
                            {item}
                          </span>
                        ))}
                      </div>

                      {/* Mobile inline visual preview */}
                      <div className="lg:hidden pt-1">
                        <div className="relative aspect-[16/10] w-full rounded-[8px] overflow-hidden bg-[#1A1817]">
                          <Image
                            src={rowPhoto.src}
                            alt={service.title}
                            fill
                            sizes="100vw"
                            className={cn("object-cover", rowPhoto.pos)}
                          />
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ) : null}
              </AnimatePresence>
            </div>
          );
        })}

        <div className="pt-6">
          <Link
            href="/services"
            className="group inline-flex items-center gap-1.5 text-sm font-medium text-[#111010] border-b border-[#111010]/30 pb-1 hover:border-[#111010] transition-colors"
          >
            <span>See how campaigns work</span>
            <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Link>
        </div>
      </div>

      {/* Desktop sticky crossfading editorial photograph */}
      <div className="hidden lg:block lg:col-span-6 lg:sticky lg:top-28">
        <div className="relative aspect-[4/3.4] w-full rounded-[10px] overflow-hidden bg-[#1A1817]">
          {CAPABILITY_PHOTOS.map((photo, idx) => {
            const visible = idx === activeIdx % CAPABILITY_PHOTOS.length;
            return (
              <div
                key={photo.src}
                className={cn(
                  "absolute inset-0 transition-all duration-700 ease-out",
                  visible
                    ? "opacity-100 scale-100 z-[1]"
                    : "opacity-0 scale-[1.03] z-0"
                )}
              >
                <Image
                  src={photo.src}
                  alt={items[idx]?.title ?? activeService.title}
                  fill
                  sizes="50vw"
                  className={cn("object-cover", photo.pos)}
                />
              </div>
            );
          })}
          <div className="absolute inset-0 z-[2] bg-gradient-to-t from-[#111010]/74 via-transparent to-transparent" />
          <div className="absolute inset-x-0 bottom-0 z-[3] p-6 flex items-end justify-between gap-4 text-white">
            <div className="space-y-1">
              <p className="text-[10.5px] uppercase tracking-[0.2em] text-[#D4BE9F]">
                Campaign Pillar
              </p>
              <p className="font-display font-light text-2xl leading-tight">
                {activeService.title}
              </p>
            </div>
            <Link
              href="/services"
              aria-label={`Explore ${activeService.title}`}
              className="h-10 w-10 rounded-full bg-white/18 backdrop-blur-md border border-white/25 inline-flex items-center justify-center hover:bg-white hover:text-[#111010] transition-colors shrink-0"
            >
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
