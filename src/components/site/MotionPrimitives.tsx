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
      className="fixed top-[68px] sm:top-[76px] left-0 right-0 h-[2px] bg-[#8A5A3C] origin-left z-40 pointer-events-none"
    />
  );
}

/**
 * Masked word-by-word editorial text reveal.
 * Optionally italicizes the trailing N words in Instrument Serif (`italicTailWords`)
 * for bespoke mixed-type studio headlines while keeping real selectable inline spaces.
 */
export function TextReveal({
  text,
  as = "h2",
  className,
  delay = 0,
  stagger = 0.028,
  immediate = false,
  italicTailWords = 0,
  italicClassName = "font-editorial italic font-normal tracking-[-0.005em] text-[1.09em]",
}: {
  text: string;
  as?: "h1" | "h2" | "h3" | "p" | "blockquote";
  className?: string;
  delay?: number;
  stagger?: number;
  immediate?: boolean;
  italicTailWords?: number;
  italicClassName?: string;
}) {
  const ref = React.useRef<HTMLElement | null>(null);
  const inView = useInView(ref, { once: true, amount: "some" });
  const prefersReduced = useReducedMotion();
  const words = React.useMemo(() => text.split(/\s+/).filter(Boolean), [text]);
  const italicStart =
    italicTailWords > 0 ? Math.max(0, words.length - italicTailWords) : words.length;
  const shouldShow = immediate || inView;

  const content = prefersReduced
    ? words.map((word, idx) => (
        <React.Fragment key={`${word}-${idx}`}>
          <span className={idx >= italicStart ? italicClassName : undefined}>{word}</span>
          {idx < words.length - 1 ? " " : ""}
        </React.Fragment>
      ))
    : words.map((word, idx) => (
        <React.Fragment key={`${word}-${idx}`}>
          <span className="inline-block overflow-hidden align-bottom pb-[0.12em] -mb-[0.12em] pr-[0.05em] -mr-[0.05em]">
            <motion.span
              className={cn(
                "inline-block will-change-transform",
                idx >= italicStart ? italicClassName : undefined
              )}
              initial={{ y: "85%", opacity: 0.001 }}
              animate={shouldShow ? { y: "0%", opacity: 1 } : { y: "85%", opacity: 0.001 }}
              transition={{
                duration: 0.54,
                delay: shouldShow ? delay + idx * stagger : 0,
                ease: EDITORIAL_EASE,
              }}
            >
              {word}
            </motion.span>
          </span>
          {idx < words.length - 1 ? " " : ""}
        </React.Fragment>
      ));

  return React.createElement(as, { ref, className }, content);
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
  colorClass = "bg-[#DDD4C6]",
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
 * Smooth editorial numeric count-up for stats & case study metrics.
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
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = parsed.target * eased;
      const formatted = parsed.hasComma
        ? current.toLocaleString("en-IN", {
            minimumFractionDigits: parsed.decimals,
            maximumFractionDigits: parsed.decimals,
          })
        : current.toFixed(parsed.decimals);

      setDisplay(
        `${parsed.prefix}${progress >= 1 ? value.match(/-?\d[\d,]*(?:\.\d+)?/)?.[0] || formatted : formatted}${parsed.suffix}`
      );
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
 * Archival hero artwork wrapper with gentle entrance & subtle scroll parallax.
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
  const y = useTransform(scrollYProgress, [0, 1], [6, -14]);

  return (
    <motion.div
      ref={ref}
      initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 18, scale: 0.975 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.72, delay: 0.12, ease: EDITORIAL_EASE }}
      style={prefersReduced ? undefined : { y }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Editorial case study dossier card — supports surface variations (`cocoa`, `ink`, `cream`)
 * and `wide` horizontal magazine spread layout for real visual variety.
 */
export function CaseStudyCard({
  study,
  index,
  featured = false,
  tone = "cocoa",
  layout = "default",
}: {
  study: CaseStudy;
  index: number;
  featured?: boolean;
  tone?: "cocoa" | "ink" | "cream";
  layout?: "default" | "wide";
}) {
  const prefersReduced = useReducedMotion();
  const [cursor, setCursor] = React.useState<{ x: number; y: number; visible: boolean }>({
    x: 0,
    y: 0,
    visible: false,
  });

  const toneStyles = {
    cocoa: {
      card: "bg-[#3B2418] text-[#F7F3EC] border-[#533829] hover:bg-[#311D13] hover:border-[#8A5A3C]",
      meta: "text-[#D4C3B2]",
      muted: "text-[#B8A491]",
      rule: "border-[#533829]",
      chip: "border-[#5E4130] text-[#E6DACD] bg-[#2D1B12]/60",
      pill: "bg-[#F7F3EC] text-[#0E0C0B]",
    },
    ink: {
      card: "bg-[#0E0C0B] text-[#F7F3EC] border-[#2A221C] hover:bg-[#161210] hover:border-[#8A5A3C]",
      meta: "text-[#C8B8A6]",
      muted: "text-[#9C9084]",
      rule: "border-[#2A221C]",
      chip: "border-[#322923] text-[#D8CEC3] bg-[#181412]",
      pill: "bg-[#F7F3EC] text-[#0E0C0B]",
    },
    cream: {
      card: "bg-[#F7F3EC] text-[#0E0C0B] border-[#DDD4C6] hover:bg-[#EFE9DF] hover:border-[#0E0C0B]",
      meta: "text-[#65594F]",
      muted: "text-[#65594F]",
      rule: "border-[#DDD4C6]",
      chip: "border-[#D2C7B7] text-[#3B2418] bg-[#FFFFFF]/75",
      pill: "bg-[#0E0C0B] text-[#F7F3EC]",
    },
  }[tone];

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
          "group relative block h-full overflow-hidden border rounded-[3px] transition-[background-color,border-color,transform] duration-300 ease-out hover:-translate-y-0.5",
          layout === "wide"
            ? "p-6 sm:p-10 lg:p-12"
            : cn(
                "p-5 sm:p-8 lg:p-9",
                featured ? "min-h-[260px] sm:min-h-[360px]" : "min-h-[250px] sm:min-h-[340px]"
              ),
          toneStyles.card
        )}
      >
        {/* Sweeping top accent hairline */}
        <span
          aria-hidden="true"
          className="absolute top-0 left-0 right-0 h-[2px] bg-[#8A5A3C] scale-x-0 group-hover:scale-x-100 origin-left transition-transform duration-500 ease-out"
        />

        {/* Floating desktop cursor pill */}
        <span
          aria-hidden="true"
          style={{
            transform: `translate(${cursor.x - 52}px, ${cursor.y - 18}px)`,
            opacity: cursor.visible ? 1 : 0,
          }}
          className={cn(
            "pointer-events-none hidden lg:inline-flex items-center gap-1 absolute top-0 left-0 z-20 px-3.5 py-1.5 text-[11px] font-medium uppercase tracking-[0.12em] rounded-full transition-opacity duration-150",
            toneStyles.pill
          )}
        >
          Open Case <ArrowUpRight className="h-3 w-3" />
        </span>

        {layout === "wide" ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-end">
            <div className="lg:col-span-7 space-y-5">
              <div className="flex flex-wrap items-center gap-3 text-[11px] uppercase tracking-[0.16em]">
                <span className="font-editorial italic text-lg normal-case tracking-normal text-[#8A5A3C]">
                  0{index + 1}
                </span>
                <span className={toneStyles.meta}>{study.brand}</span>
                <span className={toneStyles.muted}>/</span>
                <span className={toneStyles.muted}>{study.category}</span>
                <span className={toneStyles.muted}>· {study.city}</span>
              </div>

              <h3 className="font-display text-2xl sm:text-4xl lg:text-[42px] font-medium leading-[1.08] tracking-[-0.03em] group-hover:underline decoration-[#8A5A3C] decoration-1 underline-offset-8">
                {study.title}
              </h3>

              <p className={cn("text-sm sm:text-[15px] leading-relaxed max-w-xl", toneStyles.meta)}>
                {study.summary}
              </p>

              <div className="flex flex-wrap gap-2 pt-1">
                {study.deliverables.slice(0, 3).map((d) => (
                  <span
                    key={d}
                    className={cn("text-[11px] border px-2.5 py-1 rounded-[2px]", toneStyles.chip)}
                  >
                    {d}
                  </span>
                ))}
              </div>
            </div>

            <div
              className={cn(
                "lg:col-span-5 pt-6 lg:pt-0 lg:pl-10 border-t lg:border-t-0 lg:border-l flex flex-col justify-between gap-6",
                toneStyles.rule
              )}
            >
              <div>
                <div className={cn("text-[10px] uppercase tracking-[0.18em]", toneStyles.muted)}>
                  Verified Headline Outcome · {study.year}
                </div>
                <AnimatedCounter
                  value={study.headlineMetric}
                  className="block mt-2 font-editorial text-6xl sm:text-7xl lg:text-[84px] leading-[0.92] tracking-[-0.02em]"
                />
                <p className={cn("mt-2 text-xs sm:text-sm", toneStyles.meta)}>
                  {study.headlineLabel}
                </p>
              </div>

              <div
                className={cn(
                  "pt-4 border-t flex items-center justify-between text-xs uppercase tracking-[0.14em] font-medium",
                  toneStyles.rule
                )}
              >
                <span>Read full dossier</span>
                <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1" />
              </div>
            </div>
          </div>
        ) : (
          <div className="flex flex-col justify-between h-full gap-8 sm:gap-10">
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2.5 text-[11px] uppercase tracking-[0.15em]">
                  <span className="font-editorial italic text-lg normal-case tracking-normal text-[#8A5A3C]">
                    0{index + 1}
                  </span>
                  <span className={toneStyles.meta}>{study.category}</span>
                </div>
                <p className={cn("text-xs", toneStyles.muted)}>{study.city}</p>
              </div>
              <span
                className={cn(
                  "text-[11px] tabular-nums border px-2 py-0.5 rounded-[2px]",
                  toneStyles.rule,
                  toneStyles.meta
                )}
              >
                {study.year}
              </span>
            </div>

            <div className="space-y-4">
              <div className="flex flex-wrap items-baseline gap-x-3.5 gap-y-1">
                <AnimatedCounter
                  value={study.headlineMetric}
                  className="font-editorial text-5xl sm:text-6xl leading-[0.95] tracking-[-0.02em]"
                />
                <span className={cn("text-xs max-w-[190px] leading-snug", toneStyles.meta)}>
                  {study.headlineLabel}
                </span>
              </div>
              <h3 className="font-display text-xl sm:text-[26px] font-medium leading-[1.16] tracking-[-0.025em] group-hover:underline decoration-[#8A5A3C] decoration-1 underline-offset-4">
                {study.brand} — {study.title}
              </h3>
              <p className={cn("text-sm leading-relaxed", toneStyles.meta)}>{study.summary}</p>
            </div>

            <div
              className={cn(
                "pt-4 border-t flex items-center justify-between text-xs uppercase tracking-[0.12em] font-medium",
                toneStyles.rule
              )}
            >
              <span>Read case study</span>
              <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1" />
            </div>
          </div>
        )}
      </Link>
    </motion.div>
  );
}

/**
 * Seamless slow editorial marquee with feathered edge fades.
 */
export function EditorialMarquee({
  items,
  theme = "light",
}: {
  items: string[];
  theme?: "light" | "dark";
}) {
  const repeated = [...items, ...items];
  const isDark = theme === "dark";

  return (
    <Reveal
      direction="none"
      duration={0.5}
      className={cn(
        "relative overflow-hidden border-y py-5 sm:py-6",
        isDark
          ? "bg-[#0E0C0B] border-[#2A221C] text-[#E6DDD2]"
          : "bg-[#F7F3EC] border-[#DDD4C6] text-[#3B2418]"
      )}
    >
      <div
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-y-0 left-0 w-10 sm:w-24 z-10 bg-gradient-to-r to-transparent",
          isDark ? "from-[#0E0C0B]" : "from-[#F7F3EC]"
        )}
      />
      <div
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-y-0 right-0 w-10 sm:w-24 z-10 bg-gradient-to-l to-transparent",
          isDark ? "from-[#0E0C0B]" : "from-[#F7F3EC]"
        )}
      />
      <div className="animate-marquee flex items-center">
        {repeated.map((logo, idx) => (
          <div
            key={`${logo}-${idx}`}
            className="flex items-center shrink-0 px-7 sm:px-11"
          >
            <span
              className={cn(
                "font-editorial text-2xl sm:text-[28px] tracking-[0.02em] transition-colors duration-200 whitespace-nowrap",
                isDark
                  ? "text-[#D9CFC3]/85 hover:text-[#FFFFFF]"
                  : "text-[#3B2418]/85 hover:text-[#0E0C0B]"
              )}
            >
              {logo}
            </span>
            <span
              className="ml-7 sm:ml-11 h-1.5 w-1.5 rotate-45 bg-[#8A5A3C] inline-block"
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
      initial={{ y: 8 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.28, ease: EDITORIAL_EASE }}
    >
      {children}
    </motion.div>
  );
}
