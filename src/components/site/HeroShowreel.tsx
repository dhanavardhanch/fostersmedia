"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Instagram,
  MapPin,
  Pause,
  Play,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { EDITORIAL_EASE } from "@/components/site/MotionPrimitives";

interface ShowreelScene {
  id: string;
  src: string;
  alt: string;
  label: string;
  city: string;
  tag: string;
  caption: string;
  objectPos: string;
}

const HERO_SCENES: ShowreelScene[] = [
  {
    id: "cafe-visits",
    src: "/images/hero-visit.jpg",
    alt: "Indian influencer smiling and shooting cafe food & iced latte photos on her phone",
    label: "Cafe & Food Visits",
    city: "Mumbai",
    tag: "IG Story · Tagged Visit",
    caption: "Local creators walk into your cafe, order off the menu, shoot candid table photos, and share Stories live on Instagram.",
    objectPos: "object-[72%_center] sm:object-center",
  },
  {
    id: "boutique-visits",
    src: "/images/work-boutique.jpg",
    alt: "Indian creator filming fashion boutique display on smartphone for Instagram Story",
    label: "Store Visits",
    city: "Bengaluru",
    tag: "IG Reel · In-Store Try-On",
    caption: "Creators visit your retail space in person, film product details and try-ons on phone, and tag your brand location.",
    objectPos: "object-[46%_center] sm:object-center",
  },
  {
    id: "popup-nights",
    src: "/images/work-event.jpg",
    alt: "Two Indian influencers taking an Instagram Story together at an evening courtyard launch event",
    label: "Launch Nights",
    city: "Delhi · Goa",
    tag: "Live Event · Story Takeover",
    caption: "Bring real people and genuine camera-roll energy to openings, tasting nights, and weekend brand pop-ups.",
    objectPos: "object-[56%_center] sm:object-center",
  },
];

const LIGHTBOX_SCENES: ShowreelScene[] = [
  ...HERO_SCENES,
  {
    id: "pourover-reels",
    src: "/images/work-coffee.jpg",
    alt: "Creator holding smartphone filming specialty pour-over coffee carafe",
    label: "Bar Counter Reels",
    city: "Mumbai · Pune",
    tag: "IG Reel · On-Location",
    caption: "Unhurried close-up pours and ambience clips shot directly on the creator's phone during a tasting visit.",
    objectPos: "object-center",
  },
  {
    id: "beauty-trials",
    src: "/images/work-skincare.jpg",
    alt: "Sunlit Indian creator showcasing clean skincare ritual",
    label: "Salon & Beauty Visits",
    city: "Bengaluru · Hyderabad",
    tag: "IG Story · Daily Routine",
    caption: "Natural window-light skin trials and honest first-impression Stories followers genuinely trust.",
    objectPos: "object-center",
  },
  {
    id: "dining-tables",
    src: "/images/work-dining.jpg",
    alt: "Friends sharing a candlelit modern Indian dinner table",
    label: "Dining & Hosting Nights",
    city: "Chennai · Kochi",
    tag: "IG Carousel · Evening Visit",
    caption: "Warm group dinner visits captured as shareable Instagram photo dumps, Stories, and tasting Reels.",
    objectPos: "object-center",
  },
];

const SCENE_DURATION_MS = 5500;

export function HeroShowreel({
  headline,
  subheadline,
  primaryCta,
  staticStillOnly = false,
  pauseAutoAdvance = false,
  className,
  contentRef,
  contentStyle,
}: {
  headline: string;
  subheadline: string;
  primaryCta: string;
  /** When true (slow phones / reduced motion), keep a single crisp still image with zero zoom timer */
  staticStillOnly?: boolean;
  /** Keep scene 0 locked while an intro portal is still zooming in for a seamless handoff */
  pauseAutoAdvance?: boolean;
  className?: string;
  contentRef?: React.Ref<HTMLDivElement>;
  contentStyle?: React.CSSProperties;
}) {
  const prefersReduced = useReducedMotion();
  const disableMotion = Boolean(prefersReduced || staticStillOnly);
  const [activeIdx, setActiveIdx] = React.useState(0);
  const [lightboxOpen, setLightboxOpen] = React.useState(false);
  const [reelIdx, setReelIdx] = React.useState(0);
  const [reelPlaying, setReelPlaying] = React.useState(true);

  React.useEffect(() => {
    if (disableMotion || pauseAutoAdvance || lightboxOpen) return;
    const timer = window.setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % HERO_SCENES.length);
    }, SCENE_DURATION_MS);
    return () => window.clearInterval(timer);
  }, [disableMotion, pauseAutoAdvance, lightboxOpen, activeIdx]);

  React.useEffect(() => {
    if (!lightboxOpen || !reelPlaying || prefersReduced) return;
    const timer = window.setInterval(() => {
      setReelIdx((prev) => (prev + 1) % LIGHTBOX_SCENES.length);
    }, SCENE_DURATION_MS);
    return () => window.clearInterval(timer);
  }, [lightboxOpen, reelPlaying, prefersReduced, reelIdx]);

  React.useEffect(() => {
    if (!lightboxOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxOpen(false);
      if (e.key === "ArrowRight") {
        setReelIdx((prev) => (prev + 1) % LIGHTBOX_SCENES.length);
      }
      if (e.key === "ArrowLeft") {
        setReelIdx((prev) => (prev - 1 + LIGHTBOX_SCENES.length) % LIGHTBOX_SCENES.length);
      }
      if (e.key === " ") {
        e.preventDefault();
        setReelPlaying((p) => !p);
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKey);
    };
  }, [lightboxOpen]);

  const activeScene = HERO_SCENES[activeIdx];
  const currentReel = LIGHTBOX_SCENES[reelIdx];

  return (
    <>
      <section
        className={cn(
          "relative min-h-[92svh] sm:min-h-[95svh] w-full bg-[#111010] text-white flex flex-col justify-end overflow-hidden",
          className
        )}
      >
        {/* Looping full-bleed influencer visit scenes (single crisp still on slow phones) */}
        <div className="absolute inset-0" aria-hidden="true">
          {(staticStillOnly ? [HERO_SCENES[0]] : HERO_SCENES).map((scene, idx) => {
            const isActive = staticStillOnly ? true : idx === activeIdx;
            return (
              <div
                key={scene.id}
                className={cn(
                  "absolute inset-0 transition-opacity duration-1000 ease-out",
                  isActive ? "opacity-100 z-[1]" : "opacity-0 z-0"
                )}
              >
                <Image
                  key={isActive && !staticStillOnly ? `${scene.id}-active-${activeIdx}` : scene.id}
                  src={scene.src}
                  alt={scene.alt}
                  fill
                  priority={idx === 0}
                  sizes="100vw"
                  className={cn(
                    "object-cover will-change-transform",
                    scene.objectPos,
                    isActive && !disableMotion ? "animate-ken-burns" : "scale-100"
                  )}
                />
              </div>
            );
          })}

          {/* Smooth editorial left & bottom scrim keeping creator & warm sunlight luminous on the right */}
          <div className="absolute inset-0 z-[2] bg-gradient-to-t from-[#111010]/92 via-[#111010]/32 to-[#111010]/42" />
          <div className="absolute inset-0 z-[2] bg-gradient-to-r from-[#111010]/88 via-[#111010]/48 to-transparent" />
        </div>

        {/* Hero Foreground Content */}
        <div
          ref={contentRef}
          style={contentStyle}
          className="relative z-10 mx-auto max-w-7xl w-full px-5 sm:px-8 pt-28 sm:pt-36 pb-9 sm:pb-14 will-change-[opacity,transform]"
        >
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-10 lg:gap-12">
            {/* Left Copy & Actions */}
            <div className="max-w-2xl space-y-5 sm:space-y-6">
              <motion.div
                initial={prefersReduced ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, ease: EDITORIAL_EASE }}
                className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/18 text-[10.5px] sm:text-[11px] uppercase tracking-[0.18em] text-white/90"
              >
                <Instagram className="h-3.5 w-3.5 text-[#D4BE9F]" strokeWidth={1.75} />
                <span>Real Visits · Photos &amp; IG Stories</span>
              </motion.div>

              <motion.h1
                initial={prefersReduced ? false : { opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65, delay: 0.05, ease: EDITORIAL_EASE }}
                className="font-display font-light text-[clamp(2.35rem,5.5vw,4.45rem)] leading-[1.04] tracking-[-0.03em] text-white"
              >
                {headline}
              </motion.h1>

              <motion.p
                initial={prefersReduced ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.14, ease: EDITORIAL_EASE }}
                className="text-[15px] sm:text-lg text-white/78 leading-relaxed max-w-lg"
              >
                {subheadline}
              </motion.p>

              <motion.div
                initial={prefersReduced ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.22, ease: EDITORIAL_EASE }}
                className="pt-1 flex flex-col sm:flex-row items-stretch sm:items-center gap-3"
              >
                <Link
                  href="/contact"
                  className="group h-12 sm:h-[50px] px-7 rounded-full bg-white text-[#111010] text-sm font-medium inline-flex items-center justify-center gap-2 hover:bg-[#F2EFEA] active:scale-[0.985] transition-all"
                >
                  <span>{primaryCta}</span>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </Link>

                <button
                  type="button"
                  onClick={() => {
                    setReelIdx(activeIdx);
                    setReelPlaying(true);
                    setLightboxOpen(true);
                  }}
                  className="group h-12 sm:h-[50px] px-6 rounded-full bg-white/10 backdrop-blur-md border border-white/25 text-white text-sm font-medium inline-flex items-center justify-center gap-2.5 hover:bg-white/18 hover:border-white/45 active:scale-[0.985] transition-all cursor-pointer"
                >
                  <span className="h-6 w-6 rounded-full bg-white text-[#111010] inline-flex items-center justify-center shrink-0 transition-transform group-hover:scale-105">
                    <Play className="h-3 w-3 fill-current ml-0.5" />
                  </span>
                  <span>Watch story reel</span>
                </button>
              </motion.div>
            </div>

            {/* Bottom-right interactive 3-scene Instagram-style progress switcher */}
            <div className="w-full lg:w-[350px] shrink-0 space-y-2.5">
              <div className="flex items-center justify-between text-[10.5px] uppercase tracking-[0.18em] text-white/75">
                <span>{activeScene.label}</span>
                <span className="inline-flex items-center gap-1 text-[#D4BE9F]">
                  <MapPin className="h-3 w-3" />
                  {activeScene.city}
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2.5">
                {HERO_SCENES.map((scene, idx) => {
                  const isActive = idx === activeIdx;
                  return (
                    <button
                      key={scene.id}
                      type="button"
                      onClick={() => setActiveIdx(idx)}
                      aria-label={`Show visit scene: ${scene.label}`}
                      aria-pressed={isActive}
                      className="group text-left space-y-2 py-1 cursor-pointer focus-visible:outline-none"
                    >
                      <span className="block h-[2px] w-full bg-white/25 overflow-hidden rounded-full">
                        {isActive ? (
                          <span
                            key={`progress-${activeIdx}-${lightboxOpen}-${pauseAutoAdvance}`}
                            className={cn(
                              "block h-full w-full bg-white",
                              !disableMotion && !pauseAutoAdvance && !lightboxOpen
                                ? "animate-reel-progress"
                                : ""
                            )}
                          />
                        ) : (
                          <span
                            className={cn(
                              "block h-full bg-white/60 transition-all duration-300",
                              idx < activeIdx ? "w-full" : "w-0 group-hover:w-1/2"
                            )}
                          />
                        )}
                      </span>
                      <span
                        className={cn(
                          "block text-[11px] leading-tight transition-colors truncate",
                          isActive
                            ? "text-white font-medium"
                            : "text-white/55 group-hover:text-white/85"
                        )}
                      >
                        {scene.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Fullscreen 6-Scene Interactive Campaign Story Reel Lightbox */}
      <AnimatePresence>
        {lightboxOpen ? (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Fosters Media Visit Story Reel"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-[100] bg-[#0B0A0A]/96 backdrop-blur-xl flex flex-col justify-between p-4 sm:p-8 text-white"
          >
            {/* Top segmented progress bars + controls */}
            <div className="relative z-20 mx-auto max-w-6xl w-full space-y-4">
              <div className="grid grid-cols-6 gap-1.5 sm:gap-2">
                {LIGHTBOX_SCENES.map((scene, idx) => {
                  const isActive = idx === reelIdx;
                  return (
                    <button
                      key={scene.id}
                      type="button"
                      onClick={() => setReelIdx(idx)}
                      aria-label={`Jump to ${scene.label}`}
                      className="h-1 w-full rounded-full bg-white/20 overflow-hidden cursor-pointer"
                    >
                      {isActive ? (
                        <span
                          key={`lb-bar-${reelIdx}-${reelPlaying}`}
                          className={cn(
                            "block h-full w-full bg-white",
                            reelPlaying && !prefersReduced ? "animate-reel-progress" : ""
                          )}
                        />
                      ) : (
                        <span
                          className={cn(
                            "block h-full bg-white/85",
                            idx < reelIdx ? "w-full" : "w-0"
                          )}
                        />
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center justify-between">
                <div className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.2em] text-white/75">
                  <Instagram className="h-3.5 w-3.5 text-[#D4BE9F]" />
                  <span>Fosters Media · Visit Story Reel</span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setReelPlaying((p) => !p)}
                    aria-label={reelPlaying ? "Pause reel" : "Play reel"}
                    className="h-10 w-10 rounded-full bg-white/10 border border-white/20 inline-flex items-center justify-center hover:bg-white/20 transition-colors cursor-pointer"
                  >
                    {reelPlaying ? (
                      <Pause className="h-4 w-4" />
                    ) : (
                      <Play className="h-4 w-4 fill-current ml-0.5" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => setLightboxOpen(false)}
                    aria-label="Close story reel"
                    className="h-10 w-10 rounded-full bg-white/10 border border-white/20 inline-flex items-center justify-center hover:bg-white hover:text-[#111010] transition-colors cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Main frame */}
            <div className="relative mx-auto max-w-6xl w-full flex-1 my-4 sm:my-6 rounded-[12px] overflow-hidden bg-[#141312] border border-white/10">
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentReel.id}
                  initial={{ opacity: 0.25 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0.25 }}
                  transition={{ duration: 0.45, ease: EDITORIAL_EASE }}
                  className="absolute inset-0"
                >
                  <Image
                    src={currentReel.src}
                    alt={currentReel.alt}
                    fill
                    sizes="100vw"
                    priority
                    className={cn(
                      "object-cover",
                      currentReel.objectPos,
                      reelPlaying && !prefersReduced ? "animate-ken-burns" : "scale-100"
                    )}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/82 via-transparent to-black/20" />
                </motion.div>
              </AnimatePresence>

              <button
                type="button"
                onClick={() =>
                  setReelIdx((p) => (p - 1 + LIGHTBOX_SCENES.length) % LIGHTBOX_SCENES.length)
                }
                aria-label="Previous scene"
                className="absolute left-3 sm:left-5 top-1/2 -translate-y-1/2 z-10 h-11 w-11 rounded-full bg-black/45 backdrop-blur-md border border-white/20 inline-flex items-center justify-center text-white hover:bg-white hover:text-[#111010] transition-colors cursor-pointer"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={() => setReelIdx((p) => (p + 1) % LIGHTBOX_SCENES.length)}
                aria-label="Next scene"
                className="absolute right-3 sm:right-5 top-1/2 -translate-y-1/2 z-10 h-11 w-11 rounded-full bg-black/45 backdrop-blur-md border border-white/20 inline-flex items-center justify-center text-white hover:bg-white hover:text-[#111010] transition-colors cursor-pointer"
              >
                <ChevronRight className="h-5 w-5" />
              </button>

              <div className="absolute inset-x-0 bottom-0 z-10 p-5 sm:p-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div className="space-y-1.5 max-w-xl">
                  <div className="flex flex-wrap items-center gap-2 text-[11px] uppercase tracking-[0.18em] text-[#D4BE9F]">
                    <span>{currentReel.tag}</span>
                    <span>·</span>
                    <span>{currentReel.city}</span>
                  </div>
                  <h2 className="font-display font-light text-2xl sm:text-4xl tracking-[-0.02em]">
                    {currentReel.label}
                  </h2>
                  <p className="text-sm text-white/78 leading-relaxed">
                    {currentReel.caption}
                  </p>
                </div>
                <Link
                  href="/contact"
                  onClick={() => setLightboxOpen(false)}
                  className="h-11 px-6 rounded-full bg-white text-[#111010] text-sm font-medium inline-flex items-center justify-center gap-2 hover:bg-[#F2EFEA] transition-colors shrink-0"
                >
                  <span>Book a campaign</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>

            {/* Selector footer */}
            <div className="mx-auto max-w-6xl w-full flex items-center gap-2 overflow-x-auto touch-scroll-x pb-1">
              {LIGHTBOX_SCENES.map((scene, idx) => (
                <button
                  key={scene.id}
                  type="button"
                  onClick={() => setReelIdx(idx)}
                  className={cn(
                    "px-3.5 py-1.5 rounded-full text-xs whitespace-nowrap border transition-colors cursor-pointer",
                    idx === reelIdx
                      ? "bg-white text-[#111010] border-white font-medium"
                      : "bg-white/5 text-white/65 border-white/15 hover:text-white hover:border-white/35"
                  )}
                >
                  {scene.label}
                </button>
              ))}
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
