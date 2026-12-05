"use client";

import * as React from "react";
import Link from "next/link";
import {
  motion,
  useInView,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import type { CaseStudy } from "@/content/site";
import { cn } from "@/lib/utils";

/** Shared editorial easing — fast decisive entry, silky slow settle, zero bounce. */
export const EDITORIAL_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

const VIEWPORT_ONCE = { once: true, amount: 0.12 as const };

/**
 * Razor-thin 2px scroll reading progress line pinned under the sticky header.
 * Runs purely on GPU transform (scaleX) via Framer Motion scroll bindings.
 */
export function ScrollProgressBar() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 32,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX }}
      className="fixed top-16 sm:top-18 left-0 right-0 h-[2px] bg-[#8A5A3C] origin-left z-40 pointer-events-none"
    />
  );
}

/**
 * Masked word-by-word editorial text reveal.
 * Renders real inline spaces so headings remain cleanly selectable and accessible.
 */
export function TextReveal({
  text,
  as = "h2",
  className,
  delay = 0,
  stagger = 0.032,
  immediate = false,
}: {
  text: string;
  as?: "h1" | "h2" | "h3" | "p" | "blockquote";
  className?: string;
  delay?: number;
  stagger?: number;
  immediate?: boolean;
}) {
  const prefersReduced = useReducedMotion();
  const words = React.useMemo(() => text.split(/\s+/).filter(Boolean), [text]);
  const Tag = as;

  if (prefersReduced) {
    return <Tag className={className}>{text}</Tag>;
  }

  return (
    <Tag className={className}>
      {words.map((word, idx) => (
        <React.Fragment key={`${word}-${idx}`}>
          <span className="inline-block overflow-hidden align-bottom pb-[0.08em] -mb-[0.08em]">
            <motion.span
              className="inline-block will-change-transform"
              initial={{ y: "105%", opacity: 0.001 }}
              {...(immediate
                ? { animate: { y: "0%", opacity: 1 } }
                : { whileInView: { y: "0%", opacity: 1 }, viewport: VIEWPORT_ONCE })}
              transition={{
                duration: 0.58,
                delay: delay + idx * stagger,
                ease: EDITORIAL_EASE,
              }}
            >
              {word}
            </motion.span>
          </span>
          {idx < words.length - 1 ? " " : ""}
        </React.Fragment>
      ))}
    </Tag>
  );
}

/**
 * Smooth directional element reveal (supports immediate mount or scroll-triggered).
 */
export function Reveal({
  children,
  delay = 0,
  duration = 0.56,
  direction = "up",
  distance = 18,
  immediate = false,
  className,
}: {
  children: React.ReactNode;
  delay?: number;
  duration?: number;
  direction?: "up" | "down" | "left" | "right" | "none";
  distance?: number;
  immediate?: boolean;
  className?: string;
}) {
  const prefersReduced = useReducedMotion();
  const offset = React.useMemo(() => {
    if (prefersReduced || direction === "none") return { x: 0, y: 0 };
    if (direction === "up") return { x: 0, y: distance };
    if (direction === "down") return { x: 0, y: -distance };
    if (direction === "left") return { x: distance, y: 0 };
    return { x: -distance, y: 0 };
  }, [direction, distance, prefersReduced]);

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, x: offset.x, y: offset.y }}
      {...(immediate
        ? { animate: { opacity: 1, x: 0, y: 0 } }
        : { whileInView: { opacity: 1, x: 0, y: 0 }, viewport: VIEWPORT_ONCE })}
      transition={{ duration, delay, ease: EDITORIAL_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Minimal 1px editorial divider that sweeps smoothly from left to right on scroll.
 */
export function DrawRule({
  className,
  colorClass = "bg-[#DFD7CA]",
  delay = 0,
}: {
  className?: string;
  colorClass?: string;
  delay?: number;
}) {
  const prefersReduced = useReducedMotion();
  return (
    <div className={cn("w-full h-px overflow-hidden", className)} aria-hidden="true">
      <motion.div
        initial={prefersReduced ? { scaleX: 1 } : { scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={VIEWPORT_ONCE}
        transition={{ duration: 0.75, delay, ease: EDITORIAL_EASE }}
        className={cn("h-full w-full origin-left", colorClass)}
      />
    </div>
  );
}

/**
 * Staggered container & child pair for rows, grids, cards, and deliverable lists.
 */
export function StaggerGroup({
  children,
  className,
  stagger = 0.06,
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  stagger?: number;
  delay?: number;
}) {
  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={VIEWPORT_ONCE}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: stagger,
            delayChildren: delay,
          },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({
  children,
  className,
  y = 16,
}: {
  children: React.ReactNode;
  className?: string;
  y?: number;
}) {
  const prefersReduced = useReducedMotion();
  return (
    <motion.div
      variants={{
        hidden: prefersReduced ? { opacity: 1, y: 0 } : { opacity: 0, y },
        visible: {
          opacity: 1,
          y: 0,
          transition: { duration: 0.52, ease: EDITORIAL_EASE },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Smooth editorial numeric count-up for stats & case study metrics
 * (e.g. "340+", "48M+", "₹18.4Cr", "98.6%", "3.8×").
 * Renders exact final value during SSR and when reduced motion is preferred.
 */
export function AnimatedCounter({
  value,
  className,
  durationMs = 900,
}: {
  value: string;
  className?: string;
  durationMs?: number;
}) {
  const ref = React.useRef<HTMLSpanElement | null>(null);
  const inView = useInView(ref, { once: true, amount: 0.25 });
  const prefersReduced = useReducedMotion();
  const [display, setDisplay] = React.useState(value);

  const parsed = React.useMemo(() => {
    const match = value.match(/^([^\d-]*)(-?\d[\d,]*(?:\.\d+)?)(.*)$/);
    if (!match) return null;
    const rawNum = match[2].replace(/,/g, "");
    const target = Number(rawNum);
    if (!Number.isFinite(target)) return null;
    const decimals = rawNum.includes(".") ? rawNum.split(".")[1].length : 0;
    const hasComma = match[2].includes(",");
    return {
      prefix: match[1] || "",
      target,
      decimals,
      hasComma,
      suffix: match[3] || "",
    };
  }, [value]);

  React.useEffect(() => {
    if (!inView || !parsed || prefersReduced) {
      setDisplay(value);
      return;
    }

    let rafId = 0;
    const start = performance.now();

    const step = (now: number) => {
      const progress = Math.min(1, (now - start) / durationMs);
      // Cubic ease-out for crisp landing
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = parsed.target * eased;
      const formatted = parsed.hasComma
        ? current.toLocaleString("en-IN", {
            minimumFractionDigits: parsed.decimals,
            maximumFractionDigits: parsed.decimals,
          })
        : current.toFixed(parsed.decimals);

      setDisplay(`${parsed.prefix}${progress >= 1 ? value.match(/-?\d[\d,]*(?:\.\d+)?/)?.[0] || formatted : formatted}${parsed.suffix}`);
      if (progress < 1) {
        rafId = requestAnimationFrame(step);
      } else {
        setDisplay(value);
      }
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [inView, parsed, prefersReduced, value, durationMs]);

  return (
    <span ref={ref} className={cn("tabular-nums", className)}>
      {display}
    </span>
  );
}

/**
 * Archival hero specimen wrapper with gentle entrance scale & subtle scroll parallax.
 */
export function HeroPlate({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const ref = React.useRef<HTMLDivElement | null>(null);
  const prefersReduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], [8, -16]);

  return (
    <motion.div
      ref={ref}
      initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 20, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.68, delay: 0.18, ease: EDITORIAL_EASE }}
      style={prefersReduced ? undefined : { y }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Interactive case study editorial card with entrance stagger, floating desktop cursor pill,
 * subtle hover elevation, and sweeping bottom caramel accent line.
 */
export function CaseStudyCard({
  study,
  index,
  featured = false,
}: {
  study: CaseStudy;
  index: number;
  featured?: boolean;
}) {
  const prefersReduced = useReducedMotion();
  const [cursor, setCursor] = React.useState<{ x: number; y: number; visible: boolean }>({
    x: 0,
    y: 0,
    visible: false,
  });

  return (
    <motion.div
      initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={VIEWPORT_ONCE}
      transition={{ duration: 0.58, delay: (index % 2) * 0.08, ease: EDITORIAL_EASE }}
      className="h-full"
    >
      <Link
        href={`/work/${study.slug}`}
        onMouseMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          setCursor({
            x: e.clientX - rect.left,
            y: e.clientY - rect.top,
            visible: true,
          });
        }}
        onMouseLeave={() => setCursor((c) => ({ ...c, visible: false }))}
        className={cn(
          "group relative block h-full overflow-hidden border border-[#533829] bg-[#2D1B12] p-5 sm:p-8 lg:p-9 rounded-[2px] transition-[background-color,border-color,transform] duration-300 ease-out hover:-translate-y-0.5 hover:bg-[#24150E] hover:border-[#8A5A3C]",
          featured ? "min-h-[250px] sm:min-h-[340px]" : "min-h-[240px] sm:min-h-[310px]"
        )}
      >
        {/* Sweeping top caramel hairline on hover */}
        <span
          aria-hidden="true"
          className="absolute top-0 left-0 right-0 h-[2px] bg-[#8A5A3C] scale-x-0 group-hover:scale-x-100 origin-left transition-transform duration-500 ease-out"
        />

        {/* Subtle floating cursor pill on desktop hover */}
        <span
          aria-hidden="true"
          style={{
            transform: `translate(${cursor.x - 48}px, ${cursor.y - 18}px)`,
            opacity: cursor.visible ? 1 : 0,
          }}
          className="pointer-events-none hidden lg:inline-flex items-center gap-1 absolute top-0 left-0 z-20 bg-[#F7F3EC] text-[#0E0C0B] px-3 py-1.5 text-[11px] font-mono uppercase tracking-[0.12em] rounded-[2px] transition-opacity duration-150"
        >
          View Case <ArrowUpRight className="h-3 w-3" />
        </span>

        <div className="flex flex-col justify-between h-full gap-7 sm:gap-10">
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-1">
              <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#C8B8A6]">
                0{index + 1} · {study.category}
              </span>
              <p className="text-xs text-[#A99D91]">{study.city}</p>
            </div>
            <span className="font-mono text-xs text-[#C8B8A6] border border-[#533829] px-2 py-0.5 transition-colors duration-300 group-hover:border-[#8A5A3C]">
              {study.year}
            </span>
          </div>

          <div className="space-y-4">
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <AnimatedCounter
                value={study.headlineMetric}
                className="font-display text-3xl sm:text-5xl tracking-[-0.03em] text-[#F7F3EC]"
              />
              <span className="text-xs text-[#C8B8A6] max-w-[200px] leading-snug">
                {study.headlineLabel}
              </span>
            </div>
            <h3 className="font-display text-xl sm:text-[26px] leading-[1.18] tracking-[-0.02em] text-[#F7F3EC] group-hover:underline decoration-[#8A5A3C] underline-offset-4">
              {study.brand} — {study.title}
            </h3>
            <p className="text-sm text-[#C8B8A6] leading-relaxed max-w-xl">
              {study.summary}
            </p>
          </div>

          <div className="pt-4 border-t border-[#4B3224] flex items-center justify-between text-xs font-mono uppercase tracking-[0.12em] text-[#E4D9CC]">
            <span>Read case study</span>
            <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1" />
          </div>
        </div>
      </Link>
    </motion.div>
  );
}

/**
 * Seamless slow editorial marquee with feathered cream edge fades.
 */
export function EditorialMarquee({ items }: { items: string[] }) {
  const repeated = [...items, ...items];
  return (
    <Reveal
      direction="none"
      duration={0.6}
      className="relative overflow-hidden border-y border-[#DFD7CA] bg-[#F7F3EC] py-7"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 w-10 sm:w-20 bg-gradient-to-r from-[#F7F3EC] to-transparent z-10"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 w-10 sm:w-20 bg-gradient-to-l from-[#F7F3EC] to-transparent z-10"
      />
      <div className="animate-marquee flex items-center">
        {repeated.map((logo, idx) => (
          <div
            key={`${logo}-${idx}`}
            className="flex items-center shrink-0 px-7 sm:px-12"
          >
            <span className="font-display text-lg sm:text-2xl tracking-[0.04em] text-[#3B2418]/85 hover:text-[#0E0C0B] transition-colors duration-200 whitespace-nowrap">
              {logo}
            </span>
            <span
              className="ml-7 sm:ml-12 h-1.5 w-1.5 bg-[#8A5A3C] inline-block"
              aria-hidden="true"
            />
          </div>
        ))}
      </div>
    </Reveal>
  );
}

/**
 * Fast, lightweight route entrance transition for public pages (no blocking exit).
 */
export function PageTransition({ children }: { children: React.ReactNode }) {
  const prefersReduced = useReducedMotion();
  if (prefersReduced) return <>{children}</>;

  return (
    <motion.div
      initial={{ opacity: 0.01, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.34, ease: EDITORIAL_EASE }}
    >
      {children}
    </motion.div>
  );
}
