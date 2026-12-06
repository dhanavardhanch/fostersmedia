"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Instagram } from "lucide-react";
import { HeroShowreel } from "@/components/site/HeroShowreel";
import {
  detectPortalCapability,
  type PortalCapabilityResult,
} from "@/components/site/portal-capability";
import type { OPortalRect } from "@/components/site/LetterPortalCanvas";

// Lazy-load Three.js portal chunk strictly on capable devices (zero JS parsed on slow phones)
const LetterPortalCanvas = dynamic(
  () =>
    import("@/components/site/LetterPortalCanvas").then((m) => m.LetterPortalCanvas),
  { ssr: false }
);

const TAGLINE_PHRASES = [
  "REAL VISITS · PHOTOS & IG STORIES",
  "CAFES · STORES · LAUNCH NIGHTS",
  "WALK IN · SHOOT · POST ON INSTAGRAM",
];

/** Deterministic pseudo-random per-character offsets so letters rain organically (never generic linear fade). */
function charSeed(index: number, salt: number): number {
  const x = Math.sin((index + 1) * 12.9898 + salt * 78.233) * 43758.5453;
  return x - Math.floor(x);
}

function KineticTagline() {
  const prefersReduced = useReducedMotion();
  const [phraseIdx, setPhraseIdx] = React.useState(0);

  React.useEffect(() => {
    if (prefersReduced) return;
    const timer = window.setInterval(() => {
      setPhraseIdx((prev) => (prev + 1) % TAGLINE_PHRASES.length);
    }, 4600);
    return () => window.clearInterval(timer);
  }, [prefersReduced]);

  const text = TAGLINE_PHRASES[phraseIdx];

  if (prefersReduced) {
    return (
      <p className="inline-flex items-center gap-2 text-[10.5px] sm:text-[11px] uppercase tracking-[0.22em] text-white/60">
        <Instagram className="h-3 w-3 text-[#D4BE9F]" strokeWidth={1.75} />
        <span>{TAGLINE_PHRASES[0]}</span>
      </p>
    );
  }

  return (
    <div className="flex flex-col items-center gap-3.5 select-none">
      <div className="inline-flex items-center gap-2.5 text-[10px] sm:text-[11px] uppercase tracking-[0.22em] text-white/68 min-h-[20px]">
        <motion.span
          key={`ig-icon-${phraseIdx}`}
          initial={{ y: -14, rotate: -24, opacity: 0 }}
          animate={{ y: 0, rotate: 0, opacity: 1 }}
          transition={{ type: "spring", stiffness: 360, damping: 18, mass: 0.7 }}
          className="inline-flex shrink-0"
        >
          <Instagram className="h-3.5 w-3.5 text-[#D4BE9F]" strokeWidth={1.75} />
        </motion.span>

        <span className="sr-only">{text}</span>
        <AnimatePresence mode="wait">
          <motion.span
            key={text}
            aria-hidden="true"
            className="inline-flex flex-wrap justify-center overflow-visible"
          >
            {Array.from(text).map((ch, idx) => {
              const s1 = charSeed(idx, phraseIdx + 1);
              const s2 = charSeed(idx, phraseIdx + 7);
              const enterDelay = 0.03 + s1 * 0.34;
              const enterY = -(18 + s2 * 18);
              const enterRot = (s1 - 0.5) * 30;
              const exitDelay = s2 * 0.22;
              const exitY = 20 + s1 * 22;
              const exitRot = (s2 - 0.5) * 38;

              if (ch === " ") {
                return (
                  <span key={`sp-${idx}`} className="inline-block w-[0.42em]">
                    &nbsp;
                  </span>
                );
              }

              return (
                <motion.span
                  key={`${phraseIdx}-${idx}-${ch}`}
                  initial={{ y: enterY, rotate: enterRot, opacity: 0 }}
                  animate={{ y: 0, rotate: 0, opacity: 1 }}
                  exit={{
                    y: exitY,
                    rotate: exitRot,
                    opacity: 0,
                    transition: {
                      duration: 0.32,
                      delay: exitDelay,
                      ease: [0.55, 0, 1, 0.45], // accelerating gravity drop
                    },
                  }}
                  transition={{
                    type: "spring",
                    stiffness: 350,
                    damping: 19,
                    mass: 0.72,
                    delay: enterDelay,
                  }}
                  className={
                    ch === "·"
                      ? "inline-block text-[#D4BE9F] will-change-transform"
                      : "inline-block will-change-transform"
                  }
                >
                  {ch}
                </motion.span>
              );
            })}
          </motion.span>
        </AnimatePresence>
      </div>

      {/* Subtle wordless 1px breathing scroll hairline */}
      <span
        aria-hidden="true"
        className="relative block h-6 w-px overflow-hidden bg-white/15 rounded-full"
      >
        <motion.span
          animate={{ y: ["-100%", "140%"] }}
          transition={{ duration: 1.9, repeat: Infinity, ease: [0.45, 0, 0.55, 1] }}
          className="block h-1/2 w-full bg-gradient-to-b from-transparent via-[#D4BE9F] to-transparent"
        />
      </span>
    </div>
  );
}

interface LetterPortalHeroProps {
  headline: string;
  subheadline: string;
  primaryCta: string;
}

/**
 * Interactive Three.js "FOSTERS MEDIA" Letter Portal hero with wolf-in-tuxedo
 * mascot inside "O", kinetic gravity-falling letters, hidden opening navbar,
 * and an automatic zero-WebGL still-image fallback for slow phones.
 */
export function LetterPortalHero({
  headline,
  subheadline,
  primaryCta,
}: LetterPortalHeroProps) {
  const [capability, setCapability] = React.useState<PortalCapabilityResult | null>(null);
  const [webglReady, setWebglReady] = React.useState(false);
  const [hasEntered, setHasEntered] = React.useState(false);
  const [forcedFallback, setForcedFallback] = React.useState(false);
  const [portalRect, setPortalRect] = React.useState<OPortalRect>({
    cx: 0.28,
    cy: 0.465,
    rx: 0.08,
    ry: 0.14,
  });

  const outerRef = React.useRef<HTMLDivElement | null>(null);
  const canvasWrapRef = React.useRef<HTMLDivElement | null>(null);
  const entryCueRef = React.useRef<HTMLDivElement | null>(null);
  const hotspotRef = React.useRef<HTMLButtonElement | null>(null);
  const heroContentRef = React.useRef<HTMLDivElement | null>(null);

  const progressRef = React.useRef(0);
  const enteredRef = React.useRef(false);
  const inViewRef = React.useRef(true);
  const scrollAnimRef = React.useRef<number | null>(null);

  React.useEffect(() => {
    setCapability(detectPortalCapability());
  }, []);

  const portalActive = Boolean(capability?.useWebGL && !forcedFallback);

  // Notify SiteHeader synchronously whenever capability or portal mode changes
  React.useEffect(() => {
    window.dispatchEvent(new Event("fosters-portal-update"));
  }, [capability, portalActive, webglReady]);

  const applyDomVisuals = React.useCallback((p: number) => {
    if (canvasWrapRef.current) {
      const canvasAlpha = p <= 0.78 ? 1 : Math.max(0, 1 - (p - 0.78) / 0.16);
      canvasWrapRef.current.style.opacity = canvasAlpha.toFixed(4);
      canvasWrapRef.current.style.visibility = canvasAlpha <= 0.004 ? "hidden" : "visible";
    }

    if (entryCueRef.current) {
      const cueAlpha = Math.max(0, 1 - p / 0.18);
      entryCueRef.current.style.opacity = cueAlpha.toFixed(4);
      entryCueRef.current.style.transform = `translate3d(0, ${(p * p * 180).toFixed(1)}px, 0)`;
    }

    if (hotspotRef.current) {
      hotspotRef.current.style.pointerEvents = p < 0.28 ? "auto" : "none";
      hotspotRef.current.tabIndex = p < 0.28 ? 0 : -1;
    }

    if (heroContentRef.current) {
      const reveal = Math.max(0, Math.min(1, (p - 0.66) / 0.24));
      const eased = 1 - Math.pow(1 - reveal, 3);
      heroContentRef.current.style.opacity = eased.toFixed(4);
      heroContentRef.current.style.transform = `translate3d(0, ${((1 - eased) * 26).toFixed(1)}px, 0)`;
      heroContentRef.current.style.pointerEvents = reveal > 0.45 ? "auto" : "none";
    }

    const nowEntered = p >= 0.85;
    if (nowEntered !== enteredRef.current) {
      enteredRef.current = nowEntered;
      setHasEntered(nowEntered);
    }
  }, []);

  React.useEffect(() => {
    if (!portalActive) return;

    const updateProgress = () => {
      const el = outerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const travel = Math.max(el.offsetHeight - window.innerHeight, 1);
      const raw = Math.max(0, Math.min(1, -rect.top / travel));
      progressRef.current = raw;
      inViewRef.current = rect.bottom > -80 && rect.top < window.innerHeight + 80;
      applyDomVisuals(raw);
    };

    updateProgress();
    window.addEventListener("scroll", updateProgress, { passive: true });
    window.addEventListener("resize", updateProgress, { passive: true });

    return () => {
      window.removeEventListener("scroll", updateProgress);
      window.removeEventListener("resize", updateProgress);
    };
  }, [portalActive, webglReady, applyDomVisuals]);

  React.useEffect(() => {
    const cancel = () => {
      if (scrollAnimRef.current !== null) {
        window.cancelAnimationFrame(scrollAnimRef.current);
        scrollAnimRef.current = null;
      }
    };
    window.addEventListener("wheel", cancel, { passive: true });
    window.addEventListener("touchstart", cancel, { passive: true });
    return () => {
      cancel();
      window.removeEventListener("wheel", cancel);
      window.removeEventListener("touchstart", cancel);
    };
  }, []);

  const handleEnterPortal = React.useCallback(() => {
    const el = outerRef.current;
    if (!el) return;
    const targetY = Math.max(0, el.offsetTop + el.offsetHeight - window.innerHeight);
    const startY = window.scrollY;
    const distance = targetY - startY;
    if (distance <= 4) return;

    if (scrollAnimRef.current !== null) {
      window.cancelAnimationFrame(scrollAnimRef.current);
    }

    const duration = 1050;
    const startTime = performance.now();

    const step = (now: number) => {
      const t = Math.min(1, (now - startTime) / duration);
      const eased =
        t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      window.scrollTo({ top: startY + distance * eased, behavior: "auto" });
      if (t < 1) {
        scrollAnimRef.current = window.requestAnimationFrame(step);
      } else {
        scrollAnimRef.current = null;
      }
    };

    scrollAnimRef.current = window.requestAnimationFrame(step);
  }, []);

  const handleFallback = React.useCallback(() => {
    setForcedFallback(true);
    setWebglReady(false);
  }, []);

  // Slow phone / low-end device / Save-Data / reduced-motion / initial SSR frame
  if (!portalActive) {
    const isConfirmedSlow = capability !== null && !capability.useWebGL;
    return (
      <div
        id="home-hero-portal"
        data-portal-mode={isConfirmedSlow || forcedFallback ? "still" : "pending"}
      >
        <HeroShowreel
          headline={headline}
          subheadline={subheadline}
          primaryCta={primaryCta}
          staticStillOnly={isConfirmedSlow || forcedFallback}
        />
      </div>
    );
  }

  return (
    <div
      id="home-hero-portal"
      ref={outerRef}
      data-portal-mode="webgl"
      className="relative h-[220svh] w-full bg-[#111010]"
    >
      <div className="sticky top-0 h-[100svh] w-full overflow-hidden bg-[#111010]">
        <HeroShowreel
          headline={headline}
          subheadline={subheadline}
          primaryCta={primaryCta}
          pauseAutoAdvance={webglReady && !hasEntered}
          className="min-h-[100svh] sm:min-h-[100svh] h-full"
          contentRef={heroContentRef}
          contentStyle={
            webglReady
              ? { opacity: 0, pointerEvents: "none", transform: "translate3d(0, 26px, 0)" }
              : undefined
          }
        />

        {/* Three.js WebGL FOSTERS MEDIA Kinetic Letter Portal */}
        <div
          ref={canvasWrapRef}
          className={
            webglReady
              ? "absolute inset-0 z-[15] pointer-events-none"
              : "absolute inset-0 z-[15] pointer-events-none transition-opacity duration-200"
          }
          style={{ opacity: webglReady ? 1 : 0 }}
        >
          <LetterPortalCanvas
            progressRef={progressRef}
            inViewRef={inViewRef}
            maxDpr={capability?.maxDpr ?? 1.5}
            particleCount={capability?.particleCount ?? 72}
            onReady={() => {
              setWebglReady(true);
              applyDomVisuals(progressRef.current);
            }}
            onFallback={handleFallback}
            onPortalRect={setPortalRect}
          />
        </div>

        {/* Accessible clickable hotspot directly over the wolf-in-tuxedo letter "O" */}
        {webglReady ? (
          <button
            ref={hotspotRef}
            type="button"
            onClick={handleEnterPortal}
            aria-label="Zoom into the letter O in FOSTERS MEDIA to enter"
            style={{
              left: `${(portalRect.cx - portalRect.rx * 1.15) * 100}%`,
              top: `${(portalRect.cy - portalRect.ry * 1.15) * 100}%`,
              width: `${portalRect.rx * 2.3 * 100}%`,
              height: `${portalRect.ry * 2.3 * 100}%`,
            }}
            className="absolute z-[22] rounded-full cursor-pointer bg-transparent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4BE9F]/80 focus-visible:ring-offset-4 focus-visible:ring-offset-[#111010]"
          />
        ) : null}

        {/* Dynamic falling-letter tagline + subtle 1px breathing scroll hairline (no menu/buttons) */}
        {webglReady ? (
          <div
            ref={entryCueRef}
            className="absolute inset-x-0 bottom-7 sm:bottom-9 z-[24] px-5 flex justify-center text-center text-white pointer-events-none will-change-[opacity,transform]"
          >
            <KineticTagline />
          </div>
        ) : null}
      </div>
    </div>
  );
}
