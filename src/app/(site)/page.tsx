import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  ArrowUpRight,
  Camera,
  CheckCircle2,
  Instagram,
  MapPin,
} from "lucide-react";
import { getSiteContent } from "@/lib/data/repository";
import { getEditorialHero } from "@/content/site";
import {
  CaseStudyCard,
  EditorialMarquee,
  Reveal,
  StaggerGroup,
  StaggerItem,
  TextReveal,
} from "@/components/site/MotionPrimitives";
import { LetterPortalHero } from "@/components/site/LetterPortalHero";
import { ReelShowcaseStrip } from "@/components/site/ReelShowcaseStrip";
import { VisualCapabilities } from "@/components/site/VisualCapabilities";

export const dynamic = "force-dynamic";

const VISIT_CATEGORIES = [
  "Cafes & Restaurants",
  "Fashion Boutiques",
  "Salons & Skincare",
  "Brand Pop-Ups",
  "New Store Openings",
  "Weekend Events",
  "Instagram Stories & Reels",
];

const VISIT_FLOW = [
  {
    icon: MapPin,
    step: "Visit",
    title: "Walk into the campaign",
    body: "Matched local influencers arrive at your cafe, store, salon, or launch event at their booked slot.",
  },
  {
    icon: Camera,
    step: "Capture",
    title: "Shoot photos & clips",
    body: "They experience your product in person and snap candid phone photos, ambience clips, and tasting moments.",
  },
  {
    icon: Instagram,
    step: "Post",
    title: "Share on Instagram",
    body: "Posted straight to Instagram Stories, Feed, and Reels with your brand tag and real venue location sticker.",
  },
  {
    icon: CheckCircle2,
    step: "Verify & Pay",
    title: "Proof in, payout out",
    body: "Creators upload visit photos and Story screenshots in their portal; approved visits unlock smooth payouts.",
  },
];

export default async function HomePage() {
  const site = await getSiteContent();
  const hero = getEditorialHero(site.hero);

  return (
    <div>
      {/* 1. THREE.JS "FOSTERS MEDIA" LETTER "O" PORTAL -> INFLUENCER VISIT HERO */}
      <LetterPortalHero
        headline={hero.headline}
        subheadline={hero.subheadline}
        primaryCta={hero.primaryCta}
      />

      {/* 2. VENUE & CATEGORY MARQUEE */}
      <section aria-label="Spaces we run influencer visits for">
        <EditorialMarquee items={VISIT_CATEGORIES} theme="light" />
      </section>

      {/* 3. WHAT WE DO — Real Visit → Instagram Story Split (#FAF8F5) */}
      <section className="bg-[#FAF8F5] text-[#111010]">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 py-16 sm:py-24 lg:py-32">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center">
            <div className="lg:col-span-5 space-y-6">
              <Reveal distance={10}>
                <p className="text-[11px] uppercase tracking-[0.22em] text-[#9A7B5C]">
                  Built for Real Visits
                </p>
              </Reveal>
              <TextReveal
                as="h2"
                text="Real footfall. Candid photos. Live on Instagram."
                className="font-display font-light text-3xl sm:text-5xl leading-[1.08] tracking-[-0.03em] text-[#111010]"
              />
              <Reveal delay={0.1} distance={14}>
                <p className="text-[15px] sm:text-base text-[#5A544E] leading-relaxed">
                  Fosters Media sends local Indian influencers directly to your real-world
                  campaigns. Creators walk into your cafe, store, or event, take natural
                  photos and Stories on their phones, tag your brand on Instagram, and upload
                  proof right inside our private portal.
                </p>
              </Reveal>

              {/* Official House Mark presented cleanly on gallery alabaster */}
              <Reveal delay={0.18} distance={12}>
                <div className="pt-4 flex items-center gap-5 border-t border-[#E6E1D9]">
                  <Image
                    src="/brand/logo.png"
                    alt="Fosters Media — wolf in a black tuxedo on retro television"
                    width={96}
                    height={96}
                    className="w-20 h-20 sm:w-24 sm:h-24 object-contain mix-blend-multiply select-none shrink-0"
                  />
                  <div className="space-y-1">
                    <div className="text-xs font-semibold uppercase tracking-[0.14em] text-[#111010]">
                      Our House Mark
                    </div>
                    <p className="text-xs text-[#68625B] leading-relaxed max-w-[240px]">
                      Street instinct in who visits. Clean discipline in every Story &amp; payout.
                    </p>
                    <Link
                      href="/about"
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#111010] pt-1 hover:text-[#9A7B5C] transition-colors"
                    >
                      Read our story <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              </Reveal>
            </div>

            <Reveal delay={0.12} distance={20} className="lg:col-span-7">
              <div className="relative aspect-[16/10] w-full rounded-[12px] overflow-hidden bg-[#1A1817]">
                <Image
                  src="/images/work-event.jpg"
                  alt="Two Indian influencers capturing an Instagram Story together at a brand launch pop-up"
                  fill
                  sizes="(max-width: 1024px) 100vw, 58vw"
                  className="object-cover object-[56%_center] transition-transform duration-700 hover:scale-[1.03]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" />
                {/* Subtle minimal Instagram Story posted badge */}
                <div className="absolute bottom-4 left-4 right-4 sm:right-auto flex items-center gap-3 px-4 py-2.5 rounded-full bg-[#111010]/72 backdrop-blur-md border border-white/18 text-white max-w-full">
                  <span className="h-7 w-7 rounded-full bg-[#9A7B5C]/35 ring-1 ring-[#D4BE9F] inline-flex items-center justify-center shrink-0">
                    <Instagram className="h-3.5 w-3.5 text-white" />
                  </span>
                  <div className="min-w-0 leading-tight">
                    <p className="text-xs font-medium truncate">
                      Posted to Instagram Stories
                    </p>
                    <p className="text-[10.5px] text-white/65 truncate">
                      On-location visit · Tagged &amp; verified
                    </p>
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* 4. LIVE ON INSTAGRAM — Vertical Story & Reel Preview Strip (#111010) */}
      <section className="bg-[#111010] text-white">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 py-16 sm:py-24 lg:py-28 space-y-10 sm:space-y-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2.5 max-w-xl">
              <Reveal distance={10}>
                <p className="text-[11px] uppercase tracking-[0.22em] text-[#C9AC8E]">
                  Made for Instagram
                </p>
              </Reveal>
              <TextReveal
                as="h2"
                text="Photos, Stories & Reels straight from the visit."
                className="font-display font-light text-3xl sm:text-5xl leading-[1.08] tracking-[-0.03em] text-white"
              />
            </div>
            <Reveal delay={0.12}>
              <p className="text-xs sm:text-sm text-white/60 max-w-xs">
                Tap any vertical card to flip through how real influencer visits show up on
                Instagram Stories and Reels.
              </p>
            </Reveal>
          </div>

          <ReelShowcaseStrip />
        </div>
      </section>

      {/* 5. CAMPAIGN LOOKBOOK — Pure Photography Gallery (#FFFFFF) */}
      <section className="bg-[#FFFFFF] text-[#111010]">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 py-16 sm:py-24 lg:py-32 space-y-10 sm:space-y-14">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-5">
            <div className="space-y-2.5 max-w-2xl">
              <Reveal distance={10}>
                <p className="text-[11px] uppercase tracking-[0.22em] text-[#9A7B5C]">
                  Campaign Lookbook
                </p>
              </Reveal>
              <TextReveal
                as="h2"
                text="Real spaces turned into Instagram moments."
                className="font-display font-light text-3xl sm:text-5xl leading-[1.08] tracking-[-0.03em] text-[#111010]"
              />
            </div>
            <Reveal delay={0.1}>
              <Link
                href="/work"
                className="group inline-flex items-center gap-1.5 text-sm font-medium text-[#111010] border-b border-[#111010]/30 pb-1 hover:border-[#111010] transition-colors"
              >
                Explore all visits
                <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>
            </Reveal>
          </div>

          <div className="space-y-5 sm:space-y-6">
            {site.caseStudies[0] ? (
              <CaseStudyCard study={site.caseStudies[0]} index={0} aspect="wide" />
            ) : null}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
              {site.caseStudies[1] ? (
                <CaseStudyCard study={site.caseStudies[1]} index={1} aspect="portrait" />
              ) : null}
              {site.caseStudies[2] ? (
                <CaseStudyCard study={site.caseStudies[2]} index={2} aspect="portrait" />
              ) : null}
            </div>

            {site.caseStudies[3] ? (
              <CaseStudyCard study={site.caseStudies[3]} index={3} aspect="wide" />
            ) : null}
          </div>
        </div>
      </section>

      {/* 6. WHAT WE HANDLE — Interactive Photo-Switching Capabilities (#FAF8F5) */}
      <section className="bg-[#FAF8F5] text-[#111010] border-y border-[#E6E1D9]">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 py-16 sm:py-24 lg:py-32 space-y-10 sm:space-y-14">
          <div className="max-w-2xl space-y-2.5">
            <Reveal distance={10}>
              <p className="text-[11px] uppercase tracking-[0.22em] text-[#9A7B5C]">
                What We Handle
              </p>
            </Reveal>
            <TextReveal
              as="h2"
              text="From booking the visit to live Instagram Stories."
              className="font-display font-light text-3xl sm:text-5xl leading-[1.08] tracking-[-0.03em] text-[#111010]"
            />
          </div>

          <VisualCapabilities services={site.services} />
        </div>
      </section>

      {/* 7. HOW IT WORKS — Clean 4-Step Visit Flow (#FFFFFF, Zero Big Numbers) */}
      <section className="bg-[#FFFFFF] text-[#111010]">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 py-16 sm:py-24 lg:py-28 space-y-12">
          <div className="max-w-xl space-y-2.5">
            <Reveal distance={10}>
              <p className="text-[11px] uppercase tracking-[0.22em] text-[#9A7B5C]">
                How It Works
              </p>
            </Reveal>
            <TextReveal
              as="h2"
              text="Simple for brands. Effortless for creators."
              className="font-display font-light text-3xl sm:text-5xl leading-[1.08] tracking-[-0.03em] text-[#111010]"
            />
          </div>

          <StaggerGroup
            stagger={0.07}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 sm:gap-10 pt-2"
          >
            {VISIT_FLOW.map((item) => {
              const Icon = item.icon;
              return (
                <StaggerItem
                  key={item.step}
                  y={16}
                  className="pt-6 border-t border-[#E6E1D9] space-y-3"
                >
                  <div className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.2em] text-[#9A7B5C] font-medium">
                    <Icon className="h-3.5 w-3.5" strokeWidth={1.75} />
                    <span>{item.step}</span>
                  </div>
                  <h3 className="font-display font-normal text-xl sm:text-2xl text-[#111010]">
                    {item.title}
                  </h3>
                  <p className="text-sm text-[#5A544E] leading-relaxed">{item.body}</p>
                </StaggerItem>
              );
            })}
          </StaggerGroup>
        </div>
      </section>

      {/* 8. FULL-BLEED ATMOSPHERIC QUOTE BAND */}
      <section className="relative min-h-[54vh] sm:min-h-[62vh] flex items-center justify-center bg-[#111010] text-white overflow-hidden">
        <Image
          src="/images/work-dining.jpg"
          alt="Friends sharing warm evening dinner visit at restaurant"
          fill
          sizes="100vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-[#111010]/68" />
        <div className="relative z-10 mx-auto max-w-4xl px-6 py-20 text-center space-y-6">
          <TextReveal
            as="blockquote"
            text="Nothing beats a friend’s Instagram Story from a place they actually visited today."
            className="font-display font-light text-[clamp(1.75rem,4.4vw,3.4rem)] leading-[1.16] tracking-[-0.025em] text-white"
          />
          <Reveal delay={0.18}>
            <p className="text-xs uppercase tracking-[0.22em] text-[#D4BE9F]">
              Fosters Media · Why Real Visits Work
            </p>
          </Reveal>
        </div>
      </section>

      {/* 9. DUAL PHOTO CLOSING SPLIT — For Brands & For Creators (#FAF8F5) */}
      <section className="bg-[#FAF8F5] py-14 sm:py-20 lg:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
          <Reveal distance={18}>
            <Link
              href="/contact"
              className="group relative block aspect-[4/3] sm:aspect-[16/11] rounded-[12px] overflow-hidden bg-[#161413]"
            >
              <Image
                src="/images/hero-visit.jpg"
                alt="Influencer visiting cafe and shooting photo on phone"
                fill
                sizes="(max-width: 768px) 100vw, 50vw"
                className="object-cover object-[70%_center] transition-transform duration-700 group-hover:scale-[1.05]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/88 via-black/38 to-black/15" />
              <div className="absolute inset-0 p-7 sm:p-10 flex flex-col justify-between text-white">
                <span className="text-[11px] uppercase tracking-[0.2em] text-white/80">
                  For Brands &amp; Venues
                </span>
                <div className="space-y-3">
                  <h2 className="font-display font-light text-3xl sm:text-4xl leading-[1.1]">
                    Want local creators visiting your space?
                  </h2>
                  <span className="inline-flex items-center gap-2 text-sm font-medium text-white group-hover:text-[#D9C2A5] transition-colors">
                    Start a campaign
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </span>
                </div>
              </div>
            </Link>
          </Reveal>

          <Reveal delay={0.08} distance={18}>
            <Link
              href="/creators"
              className="group relative block aspect-[4/3] sm:aspect-[16/11] rounded-[12px] overflow-hidden bg-[#161413]"
            >
              <Image
                src="/images/work-boutique.jpg"
                alt="Indian creator shooting boutique display on smartphone for Instagram"
                fill
                sizes="(max-width: 768px) 100vw, 50vw"
                className="object-cover object-[45%_center] transition-transform duration-700 group-hover:scale-[1.05]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/88 via-black/38 to-black/15" />
              <div className="absolute inset-0 p-7 sm:p-10 flex flex-col justify-between text-white">
                <span className="text-[11px] uppercase tracking-[0.2em] text-white/80">
                  For Influencers
                </span>
                <div className="space-y-3">
                  <h2 className="font-display font-light text-3xl sm:text-4xl leading-[1.1]">
                    Love visiting places &amp; posting Stories?
                  </h2>
                  <span className="inline-flex items-center gap-2 text-sm font-medium text-white group-hover:text-[#D9C2A5] transition-colors">
                    Join as a creator
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </span>
                </div>
              </div>
            </Link>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
