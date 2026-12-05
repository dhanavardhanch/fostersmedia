"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, X } from "lucide-react";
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
    <header className="sticky top-0 z-40 bg-[#0E0C0B]/95 backdrop-blur-sm text-[#F7F3EC] border-b border-[#2C241E]">
      <div className="mx-auto max-w-7xl px-4 sm:px-8 h-16 sm:h-18 flex items-center justify-between gap-4">
        <div className="transition-transform duration-200 hover:scale-[1.015]">
          <BrandLogo variant="monochrome" theme="dark" size="sm" href="/" />
        </div>

        <nav aria-label="Primary" className="hidden md:flex items-center gap-7">
          {NAV_LINKS.map((item) => {
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "relative text-xs uppercase tracking-[0.14em] transition-colors duration-200 py-1.5",
                  active ? "text-[#F7F3EC]" : "text-[#B6AA9C] hover:text-[#F7F3EC]"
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

        <div className="hidden md:flex items-center gap-3">
          <Link
            href="/login"
            className="h-9 px-3.5 inline-flex items-center text-xs tracking-wide text-[#E4DDD2] border border-[#3E332B] rounded-[2px] hover:border-[#F7F3EC] hover:text-[#FFFFFF] transition-all duration-200 active:scale-[0.98]"
          >
            Creator Login
          </Link>
          <Link
            href="/contact"
            className="h-9 px-4 inline-flex items-center text-xs font-medium tracking-wide bg-[#F7F3EC] text-[#0E0C0B] rounded-[2px] hover:bg-[#FFFFFF] transition-all duration-200 active:scale-[0.98]"
          >
            Start a campaign
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          aria-label="Toggle navigation menu"
          aria-expanded={mobileOpen}
          className="md:hidden h-10 w-10 inline-flex items-center justify-center text-[#F7F3EC] border border-[#2C241E] hover:bg-[#1E1916] rounded-[2px] touch-manipulation transition-colors"
        >
          {mobileOpen ? <X className="h-5 w-5" strokeWidth={1.5} /> : <Menu className="h-5 w-5" strokeWidth={1.5} />}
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
            className="md:hidden overflow-hidden border-t border-[#2C241E] bg-[#0E0C0B]"
          >
            <div className="px-5 py-5 pb-[calc(1.5rem+env(safe-area-inset-bottom,0px))] max-h-[calc(100dvh-4rem)] overflow-y-auto space-y-5">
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
                          "min-h-[44px] flex items-center justify-between text-sm uppercase tracking-[0.14em] py-2.5 border-b border-[#1E1916]",
                          active ? "text-[#F7F3EC] font-semibold" : "text-[#C7BBB0]"
                        )}
                      >
                        <span>{item.label}</span>
                        {active ? <span className="h-1.5 w-1.5 bg-[#8A5A3C]" /> : null}
                      </Link>
                    </motion.div>
                  );
                })}
              </nav>
              <div className="flex flex-col gap-2.5 pt-1">
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="h-11 inline-flex items-center justify-center text-xs uppercase tracking-[0.12em] font-medium text-[#F7F3EC] border border-[#3E332B] rounded-[2px] active:scale-[0.985] transition-transform"
                >
                  Creator Login
                </Link>
                <Link
                  href="/contact"
                  onClick={() => setMobileOpen(false)}
                  className="h-11 inline-flex items-center justify-center text-xs uppercase tracking-[0.12em] font-semibold bg-[#8A5A3C] text-[#FFFFFF] rounded-[2px] active:scale-[0.985] transition-transform"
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
