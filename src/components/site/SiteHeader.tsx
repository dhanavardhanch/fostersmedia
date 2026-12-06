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
  const [scrolled, setScrolled] = React.useState(false);
  // Hidden on "/" strictly while the pure full-screen FOSTERS MEDIA letter portal is visible
  const [hiddenForPortal, setHiddenForPortal] = React.useState(pathname === "/");

  // Float transparently over full-bleed photographic heroes on public pages (except legal pages)
  const hasPhotoHero = !pathname.startsWith("/privacy") && !pathname.startsWith("/terms");
  const isTransparent = hasPhotoHero && !scrolled && !mobileOpen;

  React.useEffect(() => {
    const syncHeader = () => {
      if (pathname !== "/") {
        setHiddenForPortal(false);
        setScrolled(window.scrollY > 48);
        return;
      }

      const portalEl = document.getElementById("home-hero-portal");
      const mode = portalEl?.getAttribute("data-portal-mode");
      if (portalEl && mode === "webgl") {
        const travel = Math.max(portalEl.offsetHeight - window.innerHeight, 1);
        const progress = Math.max(0, Math.min(1, window.scrollY / travel));
        // Reveal header smoothly once user has zoomed through the letter O into the hero
        setHiddenForPortal(progress < 0.72 && !mobileOpen);
        setScrolled(window.scrollY > Math.max(48, portalEl.offsetHeight - 88));
      } else if (portalEl && mode === "pending") {
        // Prevent a 1-frame navbar flash before capability detection resolves
        setHiddenForPortal(window.scrollY < 48);
        setScrolled(window.scrollY > 48);
      } else {
        // Still-image fallback (slow phones / reduced motion): always show header immediately
        setHiddenForPortal(false);
        setScrolled(window.scrollY > 48);
      }
    };

    syncHeader();
    window.addEventListener("scroll", syncHeader, { passive: true });
    window.addEventListener("resize", syncHeader, { passive: true });
    window.addEventListener("fosters-portal-update", syncHeader);
    return () => {
      window.removeEventListener("scroll", syncHeader);
      window.removeEventListener("resize", syncHeader);
      window.removeEventListener("fosters-portal-update", syncHeader);
    };
  }, [pathname, mobileOpen]);

  return (
    <header
      aria-hidden={hiddenForPortal || undefined}
      className={cn(
        "fixed top-0 inset-x-0 z-40 transition-all duration-500 ease-out",
        hiddenForPortal
          ? "opacity-0 -translate-y-4 pointer-events-none"
          : "opacity-100 translate-y-0",
        isTransparent
          ? "bg-gradient-to-b from-black/55 to-transparent text-white border-b border-white/10"
          : "bg-[#FAF8F5]/92 backdrop-blur-md text-[#111010] border-b border-[#E6E1D9]"
      )}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-8 h-[68px] sm:h-[76px] flex items-center justify-between gap-4">
        <BrandLogo
          variant="image"
          theme={isTransparent ? "dark" : "light"}
          size="md"
          showTagline
          href="/"
        />

        <nav aria-label="Primary" className="hidden lg:flex items-center gap-8">
          {NAV_LINKS.map((item) => {
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "relative text-[13px] font-medium tracking-[0.02em] transition-colors duration-200 py-1.5",
                  isTransparent
                    ? active
                      ? "text-white"
                      : "text-white/80 hover:text-white"
                    : active
                      ? "text-[#111010]"
                      : "text-[#68625B] hover:text-[#111010]"
                )}
              >
                {item.label}
                {active ? (
                  <motion.span
                    layoutId="site-nav-underline"
                    transition={{ duration: 0.32, ease: EDITORIAL_EASE }}
                    className={cn(
                      "absolute bottom-0 left-0 right-0 h-[1.5px]",
                      isTransparent ? "bg-white" : "bg-[#111010]"
                    )}
                  />
                ) : null}
              </Link>
            );
          })}
        </nav>

        <div className="hidden lg:flex items-center gap-2.5">
          <Link
            href="/login"
            className={cn(
              "h-9 px-4 inline-flex items-center text-[12.5px] font-medium rounded-full transition-all duration-200 active:scale-[0.98]",
              isTransparent
                ? "text-white border border-white/30 bg-white/10 backdrop-blur-sm hover:bg-white/20"
                : "text-[#111010] border border-[#D8D1C7] hover:border-[#111010] hover:bg-[#F2EFEA]"
            )}
          >
            Creator Login
          </Link>
          <Link
            href="/contact"
            className={cn(
              "group h-9 px-5 inline-flex items-center gap-1.5 text-[12.5px] font-semibold rounded-full transition-all duration-200 active:scale-[0.98]",
              isTransparent
                ? "bg-white text-[#111010] hover:bg-[#FAF8F5]"
                : "bg-[#111010] text-white hover:bg-[#2B2724]"
            )}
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
          className={cn(
            "lg:hidden h-10 w-10 rounded-full inline-flex items-center justify-center touch-manipulation transition-colors border",
            isTransparent
              ? "text-white border-white/25 bg-black/25 backdrop-blur-sm"
              : "text-[#111010] border-[#D8D1C7] bg-white"
          )}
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
            transition={{ duration: 0.26, ease: EDITORIAL_EASE }}
            className="lg:hidden overflow-hidden border-t border-[#E6E1D9] bg-[#FAF8F5] text-[#111010]"
          >
            <div className="px-5 py-5 pb-[calc(1.5rem+env(safe-area-inset-bottom,0px))] max-h-[calc(100dvh-4.25rem)] overflow-y-auto space-y-5">
              <nav className="flex flex-col">
                {NAV_LINKS.map((item, idx) => {
                  const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
                  return (
                    <motion.div
                      key={item.href}
                      initial={{ opacity: 0, x: -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.22, delay: idx * 0.03, ease: EDITORIAL_EASE }}
                    >
                      <Link
                        href={item.href}
                        onClick={() => setMobileOpen(false)}
                        className={cn(
                          "min-h-[48px] flex items-center justify-between text-lg font-display py-2.5 border-b border-[#EAE5DD]",
                          active ? "text-[#111010] font-medium" : "text-[#5A544E]"
                        )}
                      >
                        <span>{item.label}</span>
                        <ArrowUpRight className="h-4 w-4 text-[#9A7B5C]" />
                      </Link>
                    </motion.div>
                  );
                })}
              </nav>
              <div className="flex flex-col gap-2.5 pt-1">
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="h-11 inline-flex items-center justify-center text-sm font-medium text-[#111010] border border-[#D8D1C7] bg-white rounded-full active:scale-[0.985] transition-transform"
                >
                  Creator Login
                </Link>
                <Link
                  href="/contact"
                  onClick={() => setMobileOpen(false)}
                  className="h-11 inline-flex items-center justify-center text-sm font-semibold bg-[#111010] text-white rounded-full active:scale-[0.985] transition-transform"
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
