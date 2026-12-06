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

interface StoryFormat {
  id: string;
  formatLabel: string;
  locationSticker: string;
  brandTag: string;
  title: string;
  src: string;
  alt: string;
  note: string;
  objectPosition: string;
}

const GRID_STORIES: StoryFormat[] = [
  {
    id: "cafe-table",
    formatLabel: "IG Story",
    locationSticker: "Bandra, Mumbai",
    brandTag: "@cafe.visit",
    title: "Cafe & Table Photos",
    src: "/images/hero-visit.jpg",
    alt: "Indian influencer taking Instagram photo of iced coffee and pastry at sunlit cafe",
    note: "Creators drop by your cafe, snap candid table shots of food and drinks on phone, add your location sticker, and tag your handle in Stories.",
    objectPosition: "object-[72%_center]",
  },
  {
    id: "store-tryon",
    formatLabel: "IG Story & Reel",
    locationSticker: "Indiranagar, Bengaluru",
    brandTag: "@boutique.drop",
    title: "In-Store Try-Ons & Finds",
    src: "/images/work-boutique.jpg",
    alt: "Creator filming a boutique handbag and ceramics display on her smartphone",
    note: "Real walk-ins at fashion boutiques and lifestyle stores—showing rack picks, close-up textures, and honest reactions directly to followers.",
    objectPosition: "object-[46%_center]",
  },
  {
    id: "popup-launch",
    formatLabel: "Live IG Stories",
    locationSticker: "Koramangala · Goa",
    brandTag: "@launch.night",
    title: "Pop-Ups & Launch Nights",
    src: "/images/work-event.jpg",
    alt: "Two young Indian influencers taking a candid selfie Instagram Story at a candlelit pop-up",
    note: "Friends, welcome drinks, and candid selfie Stories that fill local Instagram feeds with real energy on opening evening.",
    objectPosition: "object-[56%_center]",
  },
  {
    id: "pourover-reel",
    formatLabel: "IG Reel",
    locationSticker: "Koregaon Park, Pune",
    brandTag: "@kora.roasters",
    title: "Tasting & Pour Clips",
    src: "/images/work-coffee.jpg",
    alt: "Creator hands filming a specialty pour-over carafe on smartphone",
    note: "Short vertical clips filmed right at the counter—aesthetic enough to save, natural enough to feel like a friend's recommendation.",
    objectPosition: "object-center",
  },
];

const MODAL_STORIES: StoryFormat[] = [
  ...GRID_STORIES,
  {
    id: "beauty-trial",
    formatLabel: "IG Story Series",
    locationSticker: "Delhi NCR · Hyderabad",
    brandTag: "@vana.botanics",
    title: "Salon & Skincare Trials",
    src: "/images/work-skincare.jpg",
    alt: "Sunlit Indian creator trying a clean skincare dropper bottle",
    note: "Unhurried trial visits and morning routine Stories showing texture, glow, and tagged product takeaways.",
    objectPosition: "object-center",
  },
  {
    id: "dining-dump",
    formatLabel: "IG Photo Dump",
    locationSticker: "Chennai · Kochi",
    brandTag: "@mitti.kitchen",
    title: "Dinner & Hosting Visits",
    src: "/images/work-dining.jpg",
    alt: "Friends sharing a candlelit Indian dinner table",
    note: "Warm table photography, toasts, and evening menu Reels shared across Instagram Stories and carousels.",
    objectPosition: "object-center",
  },
];

const STORY_DURATION_MS = 5500;

export function ReelShowcaseStrip() {
  const prefersReduced = useReducedMotion();
  const [openIdx, setOpenIdx] = React.useState<number | null>(null);
  const [playing, setPlaying] = React.useState(true);

  React.useEffect(() => {
    if (openIdx === null || !playing || prefersReduced) return;
    const timer = window.setInterval(() => {
      setOpenIdx((prev) =>
        prev === null ? null : (prev + 1) % MODAL_STORIES.length
      );
    }, STORY_DURATION_MS);
    return () => window.clearInterval(timer);
  }, [openIdx, playing, prefersReduced]);

  React.useEffect(() => {
    if (openIdx === null) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenIdx(null);
      if (e.key === "ArrowRight") {
        setOpenIdx((prev) =>
          prev === null ? null : (prev + 1) % MODAL_STORIES.length
        );
      }
      if (e.key === "ArrowLeft") {
        setOpenIdx((prev) =>
          prev === null
            ? null
            : (prev - 1 + MODAL_STORIES.length) % MODAL_STORIES.length
        );
      }
      if (e.key === " ") {
        e.preventDefault();
        setPlaying((p) => !p);
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKey);
    };
  }, [openIdx]);

  const activeReel = openIdx !== null ? MODAL_STORIES[openIdx] : null;

  return (
    <>
      <div className="flex overflow-x-auto snap-x snap-mandatory touch-scroll-x -mx-5 px-5 gap-4 lg:mx-0 lg:px-0 lg:grid lg:grid-cols-4 lg:gap-5 lg:overflow-visible">
        {GRID_STORIES.map((reel, idx) => (
          <motion.button
            key={reel.id}
            type="button"
            onClick={() => {
              setOpenIdx(idx);
              setPlaying(true);
            }}
            initial={prefersReduced ? false : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: "some" }}
            transition={{
              duration: 0.55,
              delay: idx * 0.06,
              ease: EDITORIAL_EASE,
            }}
            className="group relative shrink-0 w-[74vw] sm:w-[44vw] lg:w-auto snap-start aspect-[3/4] rounded-[14px] overflow-hidden bg-[#1A1817] border border-white/12 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9AC8E]"
          >
            <Image
              src={reel.src}
              alt={reel.alt}
              fill
              sizes="(max-width: 640px) 74vw, (max-width: 1024px) 44vw, 25vw"
              className={cn(
                "object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]",
                reel.objectPosition
              )}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/88 via-black/14 to-black/42 transition-opacity duration-300 group-hover:from-black/92" />

            {/* Subtle Instagram Story top progress bar + header chrome */}
            <div className="absolute top-3 left-3.5 right-3.5 space-y-2.5">
              <div className="grid grid-cols-3 gap-1" aria-hidden="true">
                <span className="h-[2px] rounded-full bg-white/90" />
                <span className="h-[2px] rounded-full bg-white/40 group-hover:bg-white/75 transition-colors" />
                <span className="h-[2px] rounded-full bg-white/25" />
              </div>

              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/45 backdrop-blur-md border border-white/15 text-[10px] uppercase tracking-[0.12em] text-white/92">
                  <Instagram className="h-2.5 w-2.5 text-[#D4BE9F]" />
                  {reel.formatLabel}
                </span>
                <span className="h-8 w-8 rounded-full bg-white/18 backdrop-blur-md border border-white/25 text-white inline-flex items-center justify-center transition-all duration-300 group-hover:bg-white group-hover:text-[#111010] group-hover:scale-105">
                  <Play className="h-3 w-3 fill-current ml-0.5" />
                </span>
              </div>
            </div>

            {/* Bottom vertical IG story caption + subtle location tag */}
            <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5 space-y-1.5">
              <p className="inline-flex items-center gap-1 text-[10px] uppercase tracking-[0.16em] text-[#DFCBB1]">
                <MapPin className="h-2.5 w-2.5" />
                <span>{reel.locationSticker}</span>
              </p>
              <h3 className="font-display font-normal text-lg sm:text-xl leading-snug text-white">
                {reel.title}
              </h3>
              <p className="text-[11px] text-white/60">{reel.brandTag}</p>
            </div>
          </motion.button>
        ))}
      </div>

      {/* Tap-Through Vertical Instagram Story Preview Modal */}
      <AnimatePresence>
        {activeReel && openIdx !== null ? (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={`${activeReel.title} Instagram story preview`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setOpenIdx(null)}
            className="fixed inset-0 z-[100] bg-black/92 backdrop-blur-xl flex items-center justify-center p-4 sm:p-6"
          >
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setOpenIdx(
                  (openIdx - 1 + MODAL_STORIES.length) % MODAL_STORIES.length
                );
              }}
              aria-label="Previous story"
              className="hidden sm:inline-flex mr-5 h-11 w-11 rounded-full bg-white/10 border border-white/20 text-white items-center justify-center hover:bg-white hover:text-[#111010] transition-colors cursor-pointer"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>

            <motion.div
              initial={{ scale: 0.96, y: 12 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.96, y: 12 }}
              transition={{ duration: 0.28, ease: EDITORIAL_EASE }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-[400px] aspect-[9/15.8] max-h-[88dvh] rounded-[20px] overflow-hidden bg-[#141312] border border-white/15 text-white shadow-2xl"
            >
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeReel.id}
                  initial={{ opacity: 0.3 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0.3 }}
                  transition={{ duration: 0.35 }}
                  className="absolute inset-0"
                >
                  <Image
                    src={activeReel.src}
                    alt={activeReel.alt}
                    fill
                    sizes="420px"
                    priority
                    className={cn(
                      "object-cover",
                      activeReel.objectPosition,
                      playing && !prefersReduced ? "animate-ken-burns" : ""
                    )}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/92 via-black/18 to-black/55" />
                </motion.div>
              </AnimatePresence>

              {/* Tap left / right zones just like Instagram Stories */}
              <div className="absolute inset-y-20 inset-x-0 z-10 grid grid-cols-2">
                <button
                  type="button"
                  aria-label="Previous story frame"
                  onClick={() =>
                    setOpenIdx(
                      (openIdx - 1 + MODAL_STORIES.length) % MODAL_STORIES.length
                    )
                  }
                  className="w-full h-full cursor-pointer focus-visible:outline-none"
                />
                <button
                  type="button"
                  aria-label="Next story frame"
                  onClick={() =>
                    setOpenIdx((openIdx + 1) % MODAL_STORIES.length)
                  }
                  className="w-full h-full cursor-pointer focus-visible:outline-none"
                />
              </div>

              {/* Top IG Story progress bars + header */}
              <div className="relative z-20 p-4 space-y-3">
                <div className="grid grid-cols-6 gap-1">
                  {MODAL_STORIES.map((item, idx) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setOpenIdx(idx)}
                      aria-label={`View ${item.title}`}
                      className="h-[2.5px] w-full rounded-full bg-white/25 overflow-hidden cursor-pointer"
                    >
                      {idx === openIdx ? (
                        <span
                          key={`story-${openIdx}-${playing}`}
                          className={cn(
                            "block h-full w-full bg-white",
                            playing && !prefersReduced
                              ? "animate-reel-progress"
                              : ""
                          )}
                        />
                      ) : (
                        <span
                          className={cn(
                            "block h-full bg-white/85",
                            idx < openIdx ? "w-full" : "w-0"
                          )}
                        />
                      )}
                    </button>
                  ))}
                </div>

                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="h-7 w-7 rounded-full bg-[#9A7B5C]/30 ring-1 ring-[#D4BE9F] inline-flex items-center justify-center shrink-0">
                      <Instagram className="h-3.5 w-3.5 text-white" />
                    </span>
                    <div className="min-w-0 leading-tight">
                      <p className="text-xs font-medium text-white truncate">
                        {activeReel.brandTag}
                      </p>
                      <p className="text-[10px] text-white/65 truncate">
                        {activeReel.locationSticker}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => setPlaying((p) => !p)}
                      aria-label={playing ? "Pause preview" : "Play preview"}
                      className="h-9 w-9 rounded-full bg-black/40 backdrop-blur-md border border-white/15 inline-flex items-center justify-center hover:bg-white/20 transition-colors cursor-pointer"
                    >
                      {playing ? (
                        <Pause className="h-3.5 w-3.5" />
                      ) : (
                        <Play className="h-3.5 w-3.5 fill-current ml-0.5" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => setOpenIdx(null)}
                      aria-label="Close preview"
                      className="h-9 w-9 rounded-full bg-black/40 backdrop-blur-md border border-white/15 inline-flex items-center justify-center hover:bg-white hover:text-[#111010] transition-colors cursor-pointer"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Bottom caption + CTA */}
              <div className="absolute inset-x-0 bottom-0 z-20 p-5 space-y-4">
                <div className="space-y-1.5">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/12 backdrop-blur-md border border-white/20 text-[10px] uppercase tracking-[0.14em] text-[#DFCBB1]">
                    {activeReel.formatLabel} · Posted Live
                  </span>
                  <h3 className="font-display font-light text-2xl sm:text-[26px] leading-tight">
                    {activeReel.title}
                  </h3>
                  <p className="text-[13.5px] text-white/80 leading-relaxed">
                    {activeReel.note}
                  </p>
                </div>
                <Link
                  href="/contact"
                  onClick={() => setOpenIdx(null)}
                  className="w-full h-11 rounded-full bg-white text-[#111010] text-sm font-medium inline-flex items-center justify-center gap-2 hover:bg-[#F2EFEA] transition-colors"
                >
                  <span>Book visits like this</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </motion.div>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setOpenIdx((openIdx + 1) % MODAL_STORIES.length);
              }}
              aria-label="Next story"
              className="hidden sm:inline-flex ml-5 h-11 w-11 rounded-full bg-white/10 border border-white/20 text-white items-center justify-center hover:bg-white hover:text-[#111010] transition-colors cursor-pointer"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
