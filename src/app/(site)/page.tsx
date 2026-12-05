import Link from "next/link";
import Image from "next/image";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { getSiteContent } from "@/lib/data/repository";
import {
  AnimatedCounter,
  CaseStudyCard,
  DrawRule,
  EditorialMarquee,
  HeroPlate,
  Reveal,
  StaggerGroup,
  StaggerItem,
  TextReveal,
} from "@/components/site/MotionPrimitives";
import { ServicesAccordion } from "@/components/site/ServicesAccordion";

export const dynamic = "force-dynamic";

function initials(name: string) {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0] || "")
    .join("")
    .toUpperCase();
}

export default async function HomePage() {
  const site = await getSiteContent();

  return (
    <div>
      {/* 1. EDITORIAL HERO — Warm Archival Cream (#F7F3EC) with seamless full-scale wolf TV emblem */}
      <section className="paper-grain bg-[#F7F3EC] text-[#0E0C0B]">
        <div className="mx-auto max-w-7xl px-4 sm:px-8 pt-6 pb-14 sm:pt-8 sm:pb-20 lg:pt-10 lg:pb-24">
          {/* Top magazine issue strip */}
          <Reveal
            immediate
            distance={6}
            className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1.5 pb-5 sm:pb-7 border-b border-[#0E0C0B]/15 text-[10.5px] sm:text-[11px] uppercase tracking-[0.18em] text-[#65594F]"
          >
            <span>{site.hero.eyebrow}</span>
            <span className="hidden md:inline">Proof-Audited Creator Operations</span>
            <span className="tabular-nums text-[#0E0C0B] font-medium">CH. 01 · INR LEDGER</span>
          </Reveal>

          <div className="mt-10 sm:mt-14 lg:mt-16 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left 7 columns — Swiss Grotesk + Instrument Serif italic hybrid masthead */}
            <div className="lg:col-span-7 space-y-6 sm:space-y-8">
              <TextReveal
                as="h1"
                immediate
                delay={0.05}
                stagger={0.028}
                italicTailWords={2}
                text={site.hero.headline}
                className="font-display font-medium text-[clamp(2.55rem,7.8vw,5.15rem)] leading-[0.98] tracking-[-0.04em] text-[#0E0C0B]"
              />

              <Reveal immediate delay={0.26} distance={14}>
                <p className="text-[15.5px] sm:text-[18px] text-[#4A3F36] max-w-xl leading-[1.6]">
                  {site.hero.subheadline}
                </p>
              </Reveal>

              <Reveal immediate delay={0.34} distance={14}>
                <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-6 pt-1">
                  <Link
                    href="/contact"
                    className="group h-12 sm:h-[52px] px-7 inline-flex items-center justify-center gap-2.5 bg-[#8A5A3C] text-[#FFFFFF] text-[13.5px] font-medium tracking-[0.02em] rounded-[3px] hover:bg-[#73492F] active:scale-[0.985] transition-all duration-200"
                  >
                    {site.hero.primaryCta}
                    <ArrowRight
                      className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                      strokeWidth={1.75}
                    />
                  </Link>
                  <Link
                    href="/work"
                    className="group h-12 sm:h-auto inline-flex items-center justify-center gap-1.5 text-[13px] font-medium uppercase tracking-[0.12em] text-[#0E0C0B] border border-[#0E0C0B]/25 sm:border-0 sm:border-b sm:border-[#0E0C0B] rounded-[3px] sm:rounded-none px-5 sm:px-0 sm:pb-1 hover:text-[#8A5A3C] hover:border-[#8A5A3C] transition-colors"
                  >
                    {site.hero.secondaryCta}
                    <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </Link>
                </div>
              </Reveal>

              {/* Grounded trust ledger */}
              <Reveal
                immediate
                delay={0.42}
                distance={10}
                className="pt-6 sm:pt-8 border-t border-[#0E0C0B]/12 grid grid-cols-3 gap-4 max-w-lg text-[11px] sm:text-xs text-[#65594F]"
              >
                <div>
                  <div className="font-semibold text-[#0E0C0B]">18 Cities</div>
                  <div className="mt-0.5">Pan-India roster</div>
                </div>
                <div>
                  <div className="font-semibold text-[#0E0C0B]">3-Proof Gate</div>
                  <div className="mt-0.5">Verified store visits</div>
                </div>
                <div>
                  <div className="font-semibold text-[#0E0C0B]">Clean INR</div>
                  <div className="mt-0.5">Zero invoice chase</div>
                </div>
              </Reveal>
            </div>

            {/* Right 5 columns — Full Official Brand Mark seamlessly printed on archival cream plate */}
            <HeroPlate className="lg:col-span-5">
              <div className="group relative border border-[#0E0C0B]/20 bg-[#EFE9DF] p-2.5 sm:p-3 rounded-[3px]">
                {/* Precision corner registration ticks */}
                <span aria-hidden="true" className="absolute -top-1.5 -left-1.5 h-3 w-3 border-t border-l border-[#0E0C0B]/60" />
                <span aria-hidden="true" className="absolute -top-1.5 -right-1.5 h-3 w-3 border-t border-r border-[#0E0C0B]/60" />
                <span aria-hidden="true" className="absolute -bottom-1.5 -left-1.5 h-3 w-3 border-b border-l border-[#0E0C0B]/60" />
                <span aria-hidden="true" className="absolute -bottom-1.5 -right-1.5 h-3 w-3 border-b border-r border-[#0E0C0B]/60" />

                <div className="border border-[#0E0C0B]/12 bg-[#F7F3EC] px-4 py-6 sm:px-8 sm:py-9 flex flex-col items-center justify-center overflow-hidden">
                  <Image
                    src="/brand/logo.png"
                    alt="Fosters Media — wolf in a black tuxedo on a retro television"
                    width={420}
                    height={420}
                    className="w-60 h-60 sm:w-80 sm:h-80 lg:w-[340px] lg:h-[340px] object-contain mix-blend-multiply select-none transition-transform duration-700 ease-out group-hover:scale-[1.035]"
                    priority
                  />
                </div>

                <div className="px-2 pt-3 pb-1 flex items-center justify-between gap-3 text-[10px] sm:text-[10.5px] uppercase tracking-[0.16em] text-[#4E433B]">
                  <span className="truncate">{site.hero.mascotCaption}</span>
                  <span className="font-editorial italic normal-case tracking-normal text-sm text-[#0E0C0B] shrink-0">
                    House Mark
                  </span>
                </div>
              </div>
            </HeroPlate>
          </div>
        </div>
      </section>

      {/* 2. CLIENT LOGOS TICKER — Deep Ink (#0E0C0B) anchoring the fold */}
      <section aria-label="Selected client brands">
        <EditorialMarquee items={site.clientLogos} theme="dark" />
      </section>

      {/* 3. MANIFESTO & IMPACT LEDGER — Deep Ink (#0E0C0B) */}
      <section className="paper-grain bg-[#0E0C0B] text-[#F7F3EC]">
        <div className="mx-auto max-w-7xl px-4 sm:px-8 py-16 sm:py-24 lg:py-28 space-y-12 sm:space-y-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 items-end">
            <Reveal distance={10} className="lg:col-span-4">
              <p className="text-[11px] uppercase tracking-[0.2em] text-[#A99D91]">
                01 / Commercial Reality
              </p>
            </Reveal>
            <div className="lg:col-span-8">
              <TextReveal
                as="h2"
                italicTailWords={3}
                text="Reach is rented. Real trust is audited on the ground."
                className="font-display font-medium text-3xl sm:text-5xl lg:text-[54px] leading-[1.06] tracking-[-0.035em] text-[#F7F3EC]"
              />
            </div>
          </div>

          <DrawRule colorClass="bg-[#2A221C]" />

          <div className="grid grid-cols-2 lg:grid-cols-4">
            {site.stats.map((stat, idx) => (
              <Reveal
                key={stat.label}
                delay={idx * 0.07}
                distance={14}
                className="py-7 sm:py-10 odd:pr-4 even:pl-4 odd:border-r lg:border-r lg:last:border-r-0 border-b lg:border-b-0 [&:nth-last-child(-n+2)]:border-b-0 !border-[#2A221C] lg:px-8 first:lg:pl-0 last:lg:pr-0"
              >
                <div className="font-editorial text-5xl sm:text-6xl lg:text-[72px] leading-[0.95] text-[#F7F3EC]">
                  <AnimatedCounter value={stat.value} />
                </div>
                <div className="mt-3 text-[11px] sm:text-xs uppercase tracking-[0.14em] font-medium text-[#D9CFC3]">
                  {stat.label}
                </div>
                <div className="mt-1 text-[11px] text-[#8E8276]">{stat.footnote}</div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 4. SELECTED WORK — Asymmetric Magazine Dossiers on Crisp White (#FFFFFF) */}
      <section className="bg-[#FFFFFF] text-[#0E0C0B] border-b border-[#DDD4C6]">
        <div className="mx-auto max-w-7xl px-4 sm:px-8 py-16 sm:py-24 lg:py-28">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-10 sm:pb-14">
            <div className="max-w-2xl">
              <Reveal distance={10}>
                <p className="text-[11px] uppercase tracking-[0.2em] text-[#65594F]">
                  02 / Selected Work
                </p>
              </Reveal>
              <TextReveal
                as="h2"
                delay={0.05}
                italicTailWords={2}
                text="Proof-audited campaigns with measurable commercial lift."
                className="mt-2.5 font-display font-medium text-3xl sm:text-5xl tracking-[-0.035em] text-[#0E0C0B] leading-[1.06]"
              />
            </div>
            <Reveal delay={0.14} direction="left" distance={12} className="self-start md:self-auto">
              <Link
                href="/work"
                className="group inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.14em] text-[#0E0C0B] border-b border-[#0E0C0B] pb-1 hover:text-[#8A5A3C] hover:border-[#8A5A3C] transition-colors"
              >
                Full archive
                <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>
            </Reveal>
          </div>

          <div className="space-y-6">
            {/* Dossier 01 — Full-width featured cocoa spread */}
            {site.caseStudies[0] ? (
              <CaseStudyCard
                study={site.caseStudies[0]}
                index={0}
                tone="cocoa"
                layout="wide"
              />
            ) : null}

            {/* Dossiers 02 & 03 — Asymmetric Ink + Cream diptych */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {site.caseStudies[1] ? (
                <div className="lg:col-span-7">
                  <CaseStudyCard
                    study={site.caseStudies[1]}
                    index={1}
                    tone="ink"
                    featured
                  />
                </div>
              ) : null}
              {site.caseStudies[2] ? (
                <div className="lg:col-span-5">
                  <CaseStudyCard
                    study={site.caseStudies[2]}
                    index={2}
                    tone="cream"
                  />
                </div>
              ) : null}
            </div>

            {/* Dossier 04 — Wide closing spotlight */}
            {site.caseStudies[3] ? (
              <CaseStudyCard
                study={site.caseStudies[3]}
                index={3}
                tone="cream"
                layout="wide"
              />
            ) : null}
          </div>
        </div>
      </section>

      {/* 5. CAPABILITIES — Sticky Left Column + Interactive Expandable Accordion (#F7F3EC) */}
      <section className="paper-grain bg-[#F7F3EC] text-[#0E0C0B] border-b border-[#DDD4C6]">
        <div className="mx-auto max-w-7xl px-4 sm:px-8 py-16 sm:py-24 lg:py-28">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
            <div className="lg:col-span-4 lg:sticky lg:top-28 space-y-5">
              <Reveal distance={10}>
                <p className="text-[11px] uppercase tracking-[0.2em] text-[#65594F]">
                  03 / Capabilities
                </p>
              </Reveal>
              <TextReveal
                as="h2"
                delay={0.05}
                italicTailWords={2}
                text="Built for brands demanding accountability."
                className="font-display font-medium text-3xl sm:text-[42px] leading-[1.06] tracking-[-0.035em] text-[#0E0C0B]"
              />
              <Reveal delay={0.12} distance={12}>
                <p className="text-sm text-[#4E433B] leading-relaxed">
                  Click any discipline to inspect deliverables and turnaround windows. Every
                  engagement runs through our live visit &amp; INR settlement desk.
                </p>
              </Reveal>
              <Reveal delay={0.18}>
                <Link
                  href="/services"
                  className="group inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.14em] text-[#0E0C0B] border-b border-[#0E0C0B] pb-1 hover:text-[#8A5A3C] hover:border-[#8A5A3C] transition-colors pt-2"
                >
                  Explore all services
                  <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </Link>
              </Reveal>
            </div>

            <div className="lg:col-span-8">
              <ServicesAccordion services={site.services} />
            </div>
          </div>
        </div>
      </section>

      {/* 6. OPERATING RHYTHM — Open Editorial Rail on Dark Cocoa (#3B2418) */}
      <section className="paper-grain bg-[#3B2418] text-[#F7F3EC] border-b border-[#533829]">
        <div className="mx-auto max-w-7xl px-4 sm:px-8 py-16 sm:py-24 lg:py-28">
          <div className="max-w-2xl pb-10 sm:pb-16">
            <Reveal distance={10}>
              <p className="text-[11px] uppercase tracking-[0.2em] text-[#D4C3B2]">
                04 / Operating Rhythm
              </p>
            </Reveal>
            <TextReveal
              as="h2"
              delay={0.05}
              italicTailWords={2}
              text="Four disciplined steps from brief to settlement."
              className="mt-2.5 font-display font-medium text-3xl sm:text-5xl tracking-[-0.035em] leading-[1.06]"
            />
          </div>

          <DrawRule colorClass="bg-[#5E4130]" />

          <StaggerGroup
            stagger={0.08}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 divide-y md:divide-y-0 md:gap-x-8 lg:gap-x-0 lg:divide-x divide-[#5E4130]"
          >
            {site.process.map((step) => (
              <StaggerItem
                key={step.number}
                y={16}
                className="group py-8 lg:py-10 lg:px-7 first:lg:pl-0 last:lg:pr-0 flex flex-col justify-between gap-8"
              >
                <div className="flex items-center justify-between">
                  <span className="font-editorial italic text-5xl sm:text-6xl leading-none text-[#F7F3EC]/85 group-hover:text-[#FFFFFF] transition-colors">
                    {step.number}
                  </span>
                  <span
                    aria-hidden="true"
                    className="h-2 w-2 rotate-45 border border-[#C8B8A6] transition-colors duration-300 group-hover:bg-[#F7F3EC] group-hover:border-[#F7F3EC]"
                  />
                </div>
                <div className="space-y-2.5">
                  <h3 className="font-display text-xl font-medium tracking-[-0.02em] text-[#F7F3EC]">
                    {step.title}
                  </h3>
                  <p className="text-sm text-[#D4C3B2] leading-relaxed">
                    {step.description}
                  </p>
                </div>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </div>
      </section>

      {/* 7. THE ROSTER — Sculptural Creator Directory on Deep Ink (#0E0C0B) */}
      <section className="paper-grain bg-[#0E0C0B] text-[#F7F3EC] border-b border-[#2A221C]">
        <div className="mx-auto max-w-7xl px-4 sm:px-8 py-16 sm:py-24 lg:py-28">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-10 sm:pb-14">
            <div>
              <Reveal distance={10}>
                <p className="text-[11px] uppercase tracking-[0.2em] text-[#A99D91]">
                  05 / The Roster
                </p>
              </Reveal>
              <TextReveal
                as="h2"
                delay={0.05}
                italicTailWords={2}
                text="Category voices audiences actually listen to."
                className="mt-2.5 font-display font-medium text-3xl sm:text-5xl tracking-[-0.035em] text-[#F7F3EC] max-w-2xl leading-[1.06]"
              />
            </div>
            <Reveal delay={0.14} direction="left" distance={12} className="self-start md:self-auto">
              <Link
                href="/creators"
                className="group h-11 px-5 inline-flex items-center gap-2 border border-[#453930] text-xs uppercase tracking-[0.12em] font-medium text-[#F7F3EC] rounded-[3px] hover:border-[#F7F3EC] hover:bg-[#1A1614] transition-all duration-200"
              >
                Join as a creator
                <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1" />
              </Link>
            </Reveal>
          </div>

          <StaggerGroup
            stagger={0.065}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5"
          >
            {site.featuredCreators.map((creator, idx) => {
              const erVal = parseFloat(creator.engagement) || 5;
              const barPct = Math.min(100, Math.round((erVal / 9) * 100));
              return (
                <StaggerItem key={creator.handle} y={18}>
                  <div className="group h-full border border-[#2A221C] bg-[#14110F] p-6 rounded-[3px] flex flex-col justify-between gap-8 transition-all duration-300 hover:-translate-y-1 hover:border-[#8A5A3C]/80 hover:bg-[#191512]">
                    <div className="flex items-start justify-between gap-3">
                      <span className="h-11 w-11 rounded-full border border-[#3E332B] bg-[#1E1916] flex items-center justify-center font-editorial italic text-lg text-[#F7F3EC] group-hover:border-[#8A5A3C] transition-colors">
                        {initials(creator.name)}
                      </span>
                      <div className="text-right">
                        <div className="text-[10px] uppercase tracking-[0.16em] text-[#8E8276]">
                          0{idx + 1} · {creator.city}
                        </div>
                        <div className="mt-0.5 text-xs font-medium text-[#D9CFC3] tabular-nums">
                          {creator.followers}
                        </div>
                      </div>
                    </div>

                    <div>
                      <h3 className="font-display text-xl font-medium text-[#F7F3EC] tracking-[-0.02em]">
                        {creator.name}
                      </h3>
                      <p className="text-xs text-[#9C9084] mt-0.5">{creator.handle}</p>
                      <p className="mt-3 text-[11px] uppercase tracking-[0.12em] text-[#C8B8A6]">
                        {creator.niche}
                      </p>
                    </div>

                    <div className="space-y-1.5 pt-4 border-t border-[#26201B]">
                      <div className="flex items-center justify-between text-[11px] tabular-nums">
                        <span className="text-[#8E8276]">Engagement</span>
                        <span className="text-[#F7F3EC] font-medium">{creator.engagement}</span>
                      </div>
                      <div className="h-[2px] w-full bg-[#2A221C] overflow-hidden">
                        <div
                          className="h-full bg-[#8A5A3C] transition-all duration-500"
                          style={{ width: `${barPct}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </StaggerItem>
              );
            })}
          </StaggerGroup>
        </div>
      </section>

      {/* 8. EDITORIAL PULL QUOTE — Pure White (#FFFFFF) */}
      <section className="bg-[#FFFFFF] text-[#0E0C0B] border-b border-[#DDD4C6]">
        <div className="mx-auto max-w-4xl px-5 sm:px-8 py-16 sm:py-24 lg:py-32 text-center">
          <Reveal distance={10}>
            <span
              aria-hidden="true"
              className="font-editorial text-6xl sm:text-7xl leading-none text-[#8A5A3C]/70 block mb-2"
            >
              &ldquo;
            </span>
          </Reveal>

          <TextReveal
            as="blockquote"
            stagger={0.016}
            text={site.testimonial.quote}
            className="font-editorial italic text-[clamp(1.75rem,4vw,3.1rem)] leading-[1.2] tracking-[-0.01em] text-[#0E0C0B]"
          />

          <div className="mt-9 sm:mt-11 flex flex-col items-center gap-3">
            <span className="w-12 h-px bg-[#8A5A3C]" aria-hidden="true" />
            <Reveal delay={0.18} distance={8} className="space-y-0.5">
              <div className="text-sm font-semibold text-[#0E0C0B]">
                {site.testimonial.author}
              </div>
              <div className="text-xs uppercase tracking-[0.14em] text-[#65594F]">
                {site.testimonial.title} · {site.testimonial.company}
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* 9. CLOSING EDITORIAL SLAB — Warm Cream (#F7F3EC) framing dark masthead */}
      <section className="paper-grain bg-[#F7F3EC] py-14 sm:py-20 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-8">
          <div className="bg-[#3B2418] text-[#F7F3EC] border border-[#533829] rounded-[3px] p-7 sm:p-12 lg:p-16 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-8 space-y-5">
              <Reveal distance={10}>
                <p className="text-[11px] uppercase tracking-[0.2em] text-[#D4C3B2]">
                  {site.closingCta.eyebrow}
                </p>
              </Reveal>
              <TextReveal
                as="h2"
                delay={0.06}
                italicTailWords={2}
                text={site.closingCta.headline}
                className="font-display font-medium text-3xl sm:text-5xl lg:text-[58px] leading-[1.03] tracking-[-0.035em]"
              />
              <Reveal delay={0.16} distance={14}>
                <p className="text-sm sm:text-base text-[#D8C8B8] max-w-xl leading-relaxed">
                  {site.closingCta.body}
                </p>
              </Reveal>
              <Reveal delay={0.22} distance={12} className="pt-2">
                <Link
                  href="/contact"
                  className="group w-full sm:w-auto h-12 sm:h-[52px] px-8 inline-flex items-center justify-center gap-2.5 bg-[#F7F3EC] text-[#0E0C0B] text-sm font-semibold rounded-[3px] hover:bg-[#FFFFFF] active:scale-[0.985] transition-all duration-200"
                >
                  {site.closingCta.buttonLabel}
                  <ArrowRight
                    className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                    strokeWidth={1.75}
                  />
                </Link>
              </Reveal>
            </div>

            <Reveal
              delay={0.18}
              distance={14}
              className="lg:col-span-4 flex lg:justify-end"
            >
              <div className="bg-[#F7F3EC] border border-[#DDD4C6] p-4 sm:p-5 rounded-[3px] w-44 sm:w-52">
                <Image
                  src="/brand/logo.png"
                  alt="Fosters Media house seal"
                  width={200}
                  height={200}
                  className="w-full h-auto object-contain mix-blend-multiply select-none"
                />
              </div>
            </Reveal>
          </div>
        </div>
      </section>
    </div>
  );
}
