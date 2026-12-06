"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import {
  motion,
  useInView,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import {
  getCaseStudyPhoto,
  getEditorialCaseStudy,
  type CaseStudy,
} from "@/content/site";
import { cn } from "@/lib/utils";

export { getCaseStudyPhoto };

/** Smooth luxury easing — confident start, silky settle, zero bounce. */
export const EDITORIAL_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

const VIEWPORT_ONCE = { once: true, amount: "some" as const };

/**
 * Subtle 2px top reading progress bar.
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
      className="fixed top-0 left-0 right-0 h-[2px] bg-[#9A7B5C] origin-left z-50 pointer-events-none"
    />
  );
}

/**
 * Clean masked word reveal observed on the unclipped outer heading so headings never get stuck hidden.
 */
export function TextReveal({
  text,
  as = "h2",
  className,
  delay = 0,
  stagger = 0.025,
  immediate = false,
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
  const inView = useInView(ref, VIEWPORT_ONCE);
  const prefersReduced = useReducedMotion();
  const words = React.useMemo(() => text.split(/\s+/).filter(Boolean), [text]);
  const shouldShow = immediate || inView;

  const content = prefersReduced
    ? text
    : words.map((word, idx) => (
        <React.Fragment key={`${word}-${idx}`}>
          <span className="inline-block overflow-hidden align-bottom pb-[0.09em] -mb-[0.09em]">
            <motion.span
              className="inline-block will-change-transform"
              initial={{ y: "75%", opacity: 0.001 }}
              animate={shouldShow ? { y: "0%", opacity: 1 } : { y: "75%", opacity: 0.001 }}
              transition={{
                duration: 0.55,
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
 * Smooth directional reveal.
 */
export function Reveal({
  children,
  delay = 0,
  duration = 0.58,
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

export function DrawRule({
  className,
  colorClass = "bg-[#E6E1D9]",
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
        transition={{ duration: 0.72, delay, ease: EDITORIAL_EASE }}
        className={cn("h-full w-full origin-left", colorClass)}
      />
    </div>
  );
}

export function StaggerGroup({
  children,
  className,
  stagger = 0.065,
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
      initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.68, ease: EDITORIAL_EASE }}
      style={prefersReduced ? undefined : { y }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Full-bleed photography-first editorial showcase card — zero fake metric clutter.
 */
export function CaseStudyCard({
  study,
  index,
  aspect = "landscape",
}: {
  study: CaseStudy;
  index: number;
  featured?: boolean;
  tone?: "cocoa" | "ink" | "cream";
  layout?: "default" | "wide";
  aspect?: "wide" | "landscape" | "portrait";
}) {
  const prefersReduced = useReducedMotion();
  const displayStudy = getEditorialCaseStudy(study);
  const photo = getCaseStudyPhoto(displayStudy.slug, index);
  const [cursor, setCursor] = React.useState<{ x: number; y: number; visible: boolean }>({
    x: 0,
    y: 0,
    visible: false,
  });

  const ratioClass = {
    wide: "aspect-[4/3] sm:aspect-[16/9] lg:aspect-[21/9]",
    landscape: "aspect-[4/3] sm:aspect-[16/11]",
    portrait: "aspect-[4/5] sm:aspect-[4/4.6]",
  }[aspect];

  return (
    <motion.div
      initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={VIEWPORT_ONCE}
      transition={{ duration: 0.6, delay: (index % 2) * 0.08, ease: EDITORIAL_EASE }}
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
        className="group block h-full"
      >
        <div
          className={cn(
            "relative w-full overflow-hidden rounded-[8px] bg-[#1A1817]",
            ratioClass
          )}
        >
          <Image
            src={photo}
            alt={`${displayStudy.brand} — ${displayStudy.title}`}
            fill
            sizes={aspect === "wide" ? "100vw" : "(max-width: 1024px) 100vw, 50vw"}
            className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.045]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#111010]/78 via-[#111010]/12 to-transparent transition-opacity duration-300 group-hover:from-[#111010]/85" />

          {/* Floating desktop cursor badge */}
          <span
            aria-hidden="true"
            style={{
              transform: `translate(${cursor.x - 52}px, ${cursor.y - 18}px)`,
              opacity: cursor.visible ? 1 : 0,
            }}
            className="pointer-events-none hidden lg:inline-flex items-center gap-1 absolute top-0 left-0 z-20 px-4 py-1.5 text-[11px] font-medium tracking-[0.06em] rounded-full bg-white text-[#111010] shadow-md transition-opacity duration-150"
          >
            View story <ArrowUpRight className="h-3.5 w-3.5" />
          </span>

          {/* Top-left refined glass category pill */}
          <div className="absolute top-4 left-4 right-4 flex items-center justify-between gap-2">
            <span className="px-3 py-1 rounded-full bg-black/38 backdrop-blur-md border border-white/15 text-[10.5px] tracking-[0.08em] text-white/95">
              {displayStudy.category}
            </span>
            <span className="h-9 w-9 rounded-full bg-white/15 backdrop-blur-md border border-white/20 text-white inline-flex items-center justify-center transition-all duration-300 group-hover:bg-white group-hover:text-[#111010] lg:opacity-0 lg:group-hover:opacity-100">
              <ArrowUpRight className="h-4 w-4" />
            </span>
          </div>

          {/* Bottom title overlay */}
          <div className="absolute inset-x-0 bottom-0 p-5 sm:p-8 text-white">
            <p className="text-[11px] uppercase tracking-[0.18em] text-white/75">
              {displayStudy.brand} · {displayStudy.city}
            </p>
            <h3 className="mt-1.5 font-display font-light text-2xl sm:text-3xl lg:text-[34px] leading-[1.12] tracking-[-0.02em] max-w-2xl">
              {displayStudy.title}
            </h3>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}

/**
 * Subtle category / focus marquee strip.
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
    <div
      className={cn(
        "relative overflow-hidden border-y py-5",
        isDark
          ? "bg-[#111010] border-[#272422] text-white/75"
          : "bg-[#FAF8F5] border-[#E6E1D9] text-[#4E4944]"
      )}
    >
      <div
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-y-0 left-0 w-12 sm:w-28 z-10 bg-gradient-to-r to-transparent",
          isDark ? "from-[#111010]" : "from-[#FAF8F5]"
        )}
      />
      <div
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-y-0 right-0 w-12 sm:w-28 z-10 bg-gradient-to-l to-transparent",
          isDark ? "from-[#111010]" : "from-[#FAF8F5]"
        )}
      />
      <div className="animate-marquee flex items-center">
        {repeated.map((label, idx) => (
          <div key={`${label}-${idx}`} className="flex items-center shrink-0 px-7 sm:px-11">
            <span className="font-display font-light text-lg sm:text-2xl tracking-[-0.01em] whitespace-nowrap">
              {label}
            </span>
            <span
              className="ml-7 sm:ml-11 h-1 w-1 rounded-full bg-[#9A7B5C] inline-block"
              aria-hidden="true"
            />
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * Instant-paint lightweight route transition (never blanks first frame on mobile).
 */
export function PageTransition({ children }: { children: React.ReactNode }) {
  const prefersReduced = useReducedMotion();
  if (prefersReduced) return <>{children}</>;

  return (
    <motion.div
      initial={{ y: 6 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.25, ease: EDITORIAL_EASE }}
    >
      {children}
    </motion.div>
  );
}
