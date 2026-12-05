"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { EDITORIAL_EASE } from "@/components/site/MotionPrimitives";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { href: "/work", label: "Work" },
  { href: "/services", label: "Services" },
  { href: "/about", label: "About" },
  { href: "/creators", label: "Creators" },
  { href: "/contact", label: "Contact" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = React.useState(false);

  return (
    <header className="sticky top-0 z-40 bg-[#F7F3EC]/92 backdrop-blur-md text-[#0E0C0B] border-b border-[#DDD4C6]">
      <div className="mx-auto max-w-7xl px-4 sm:px-8 h-[68px] sm:h-[76px] flex items-center justify-between gap-4">
        <BrandLogo variant="image" theme="light" size="md" showTagline href="/" />

        <nav aria-label="Primary" className="hidden lg:flex items-center gap-8">
          {NAV_LINKS.map((item) => {
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "relative text-[12px] font-medium uppercase tracking-[0.14em] transition-colors duration-200 py-1.5",
                  active ? "text-[#0E0C0B]" : "text-[#65594F] hover:text-[#0E0C0B]"
                )}
              >
                {item.label}
                {active ? (
                  <motion.span
                    layoutId="site-nav-underline"
                    transition={{ duration: 0.35, ease: EDITORIAL_EASE }}
                    className="absolute bottom-0 left-0 right-0 h-[1.5px] bg-[#8A5A3C]"
                  />
                ) : null}
              </Link>
            );
          })}
        </nav>

        <div className="hidden lg:flex items-center gap-3">
          <Link
            href="/login"
            className="h-10 px-4 inline-flex items-center text-[12px] font-medium tracking-[0.04em] text-[#0E0C0B] border border-[#CEC3B2] bg-transparent rounded-[3px] hover:border-[#0E0C0B] hover:bg-[#EFE9DF] transition-all duration-200 active:scale-[0.98]"
          >
            Creator Login
          </Link>
          <Link
            href="/contact"
            className="group h-10 px-5 inline-flex items-center gap-1.5 text-[12px] font-medium tracking-[0.04em] bg-[#0E0C0B] text-[#F7F3EC] rounded-[3px] hover:bg-[#3B2418] transition-all duration-200 active:scale-[0.98]"
          >
            Start a campaign
            <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          aria-label="Toggle navigation menu"
          aria-expanded={mobileOpen}
          className="lg:hidden h-10 w-10 inline-flex items-center justify-center text-[#0E0C0B] border border-[#CEC3B2] bg-[#FFFFFF]/70 hover:border-[#0E0C0B] rounded-[3px] touch-manipulation transition-colors"
        >
          {mobileOpen ? (
            <X className="h-5 w-5" strokeWidth={1.6} />
          ) : (
            <Menu className="h-5 w-5" strokeWidth={1.6} />
          )}
        </button>
      </div>

      <AnimatePresence initial={false}>
        {mobileOpen ? (
          <motion.div
            key="mobile-nav"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.28, ease: EDITORIAL_EASE }}
            className="lg:hidden overflow-hidden border-t border-[#DDD4C6] bg-[#F7F3EC]"
          >
            <div className="px-5 py-5 pb-[calc(1.5rem+env(safe-area-inset-bottom,0px))] max-h-[calc(100dvh-4.25rem)] overflow-y-auto space-y-5">
              <nav className="flex flex-col">
                {NAV_LINKS.map((item, idx) => {
                  const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
                  return (
                    <motion.div
                      key={item.href}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.24, delay: idx * 0.035, ease: EDITORIAL_EASE }}
                    >
                      <Link
                        href={item.href}
                        onClick={() => setMobileOpen(false)}
                        className={cn(
                          "min-h-[48px] flex items-center justify-between text-lg font-display py-2.5 border-b border-[#E3DBD0]",
                          active ? "text-[#0E0C0B] font-semibold" : "text-[#4E433B]"
                        )}
                      >
                        <span className="flex items-baseline gap-3">
                          <span className="font-editorial italic text-sm text-[#8A5A3C]">
                            0{idx + 1}
                          </span>
                          <span>{item.label}</span>
                        </span>
                        <ArrowUpRight className="h-4 w-4 text-[#8E8276]" />
                      </Link>
                    </motion.div>
                  );
                })}
              </nav>
              <div className="flex flex-col gap-2.5 pt-1">
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="h-11 inline-flex items-center justify-center text-xs uppercase tracking-[0.12em] font-semibold text-[#0E0C0B] border border-[#0E0C0B]/30 bg-[#FFFFFF] rounded-[3px] active:scale-[0.985] transition-transform"
                >
                  Creator Login
                </Link>
                <Link
                  href="/contact"
                  onClick={() => setMobileOpen(false)}
                  className="h-11 inline-flex items-center justify-center text-xs uppercase tracking-[0.12em] font-semibold bg-[#0E0C0B] text-[#F7F3EC] rounded-[3px] active:scale-[0.985] transition-transform"
                >
                  Start a campaign
                </Link>
              </div>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </header>
  );
}
