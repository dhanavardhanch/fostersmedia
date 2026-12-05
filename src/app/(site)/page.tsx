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
import { TvMark } from "@/components/brand/TvMark";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const site = await getSiteContent();

  return (
    <div>
      {/* 1. HERO (Ink Black #0E0C0B) */}
      <section className="bg-[#0E0C0B] text-[#F7F3EC] border-b border-[#2C241E]">
        <div className="mx-auto max-w-7xl px-4 sm:px-8 py-12 sm:py-22 lg:py-28">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-9 lg:gap-10 items-end">
            <div className="lg:col-span-8 space-y-5 sm:space-y-7">
              <Reveal immediate delay={0.04} distance={10}>
                <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#B6AA9C]">
                  {site.hero.eyebrow}
                </p>
              </Reveal>

              <TextReveal
                as="h1"
                immediate
                delay={0.08}
                stagger={0.03}
                text={site.hero.headline}
                className="font-display font-bold text-[clamp(2.15rem,7.5vw,5rem)] leading-[1.03] tracking-[-0.035em] text-[#F7F3EC]"
              />

              <Reveal immediate delay={0.28} distance={14}>
                <p className="text-[15px] sm:text-lg text-[#C7BBB0] max-w-2xl leading-relaxed">
                  {site.hero.subheadline}
                </p>
              </Reveal>

              <Reveal immediate delay={0.36} distance={14}>
                <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 pt-2">
                  <Link
                    href="/contact"
                    className="group h-12 px-6 inline-flex items-center justify-center gap-2 bg-[#8A5A3C] text-[#FFFFFF] text-sm font-semibold rounded-[2px] hover:bg-[#73492F] active:scale-[0.985] transition-all duration-200"
                  >
                    {site.hero.primaryCta}
                    <ArrowRight
                      className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                      strokeWidth={1.75}
                    />
                  </Link>
                  <Link
                    href="/work"
                    className="h-12 px-6 inline-flex items-center justify-center gap-2 border border-[#453930] text-[#F7F3EC] text-sm font-medium rounded-[2px] hover:border-[#F7F3EC] hover:bg-[#1A1614] active:scale-[0.985] transition-all duration-200"
                  >
                    {site.hero.secondaryCta}
                  </Link>
                </div>
              </Reveal>
            </div>

            {/* Archival Specimen Plate featuring the Wolf-in-Tuxedo retro TV emblem */}
            <HeroPlate className="lg:col-span-4">
              <div className="group border border-[#2C241E] bg-[#151210] p-5 rounded-[2px] transition-colors duration-300 hover:border-[#533829]">
                <div className="bg-[#FFFFFF] p-6 sm:p-8 flex items-center justify-center border border-[#2C241E] overflow-hidden">
                  <Image
                    src="/brand/logo.png"
                    alt="Fosters Media emblem — wolf in tuxedo on retro television"
                    width={240}
                    height={240}
                    className="w-44 h-44 sm:w-52 sm:h-52 object-contain transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                    priority
                  />
                </div>
                <div className="mt-4 flex items-center justify-between gap-3 text-[11px] font-mono uppercase tracking-[0.14em] text-[#A99D91]">
                  <span>{site.hero.mascotCaption}</span>
                  <span className="whitespace-nowrap shrink-0">EST. IN</span>
                </div>
              </div>
            </HeroPlate>
          </div>
        </div>
      </section>

      {/* 2. NUMBERS STRIP (Cream #F7F3EC) */}
      <section className="bg-[#F7F3EC] border-b border-[#DFD7CA]">
        <div className="mx-auto max-w-7xl px-4 sm:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 border-collapse">
            {site.stats.map((stat, idx) => (
              <Reveal
                key={stat.label}
                delay={idx * 0.07}
                distance={14}
                className="py-7 sm:py-11 odd:pr-4 even:pl-4 odd:border-r lg:odd:border-r-0 lg:border-r lg:last:border-r-0 border-b lg:border-b-0 [&:nth-last-child(-n+2)]:border-b-0 border-[#DFD7CA] lg:px-8 first:lg:pl-0 last:lg:pr-0"
              >
                <div className="font-display font-bold text-3xl sm:text-5xl tracking-[-0.03em] text-[#0E0C0B] tabular-nums">
                  <AnimatedCounter value={stat.value} />
                </div>
                <div className="mt-1.5 sm:mt-2 text-[11px] sm:text-xs uppercase tracking-[0.1em] font-semibold text-[#3B2418]">
                  {stat.label}
                </div>
                <div className="mt-1 font-mono text-[10px] text-[#8E8276]">
                  {stat.footnote}
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 3. SERVICES EDITORIAL LIST (White #FFFFFF) */}
      <section className="bg-[#FFFFFF] border-b border-[#DFD7CA]">
        <div className="mx-auto max-w-7xl px-4 sm:px-8 py-14 sm:py-20 lg:py-28">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 pb-9 sm:pb-12">
            <div>
              <Reveal distance={10}>
                <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#6B5F55]">
                  Capabilities
                </p>
              </Reveal>
              <TextReveal
                as="h2"
                delay={0.05}
                text="Campaign infrastructure built for commercial accountability."
                className="mt-2 font-display text-3xl sm:text-5xl tracking-[-0.03em] text-[#0E0C0B] max-w-2xl leading-[1.08]"
              />
            </div>
            <Reveal delay={0.14} direction="left" distance={12} className="self-start md:self-auto">
              <Link
                href="/services"
                className="group inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.14em] text-[#0E0C0B] border-b border-[#0E0C0B] pb-1 hover:text-[#8A5A3C] hover:border-[#8A5A3C] transition-colors"
              >
                All services{" "}
                <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>
            </Reveal>
          </div>

          <DrawRule />
          <StaggerGroup stagger={0.065}>
            {site.services.map((service) => (
              <StaggerItem key={service.slug} y={14}>
                <div className="group grid grid-cols-1 lg:grid-cols-12 gap-3.5 lg:gap-8 py-6 sm:py-8 border-b border-[#DFD7CA] hover:bg-[#FAF7F2] transition-colors duration-200 sm:px-3 sm:-mx-3">
                  <div className="lg:col-span-4 flex items-baseline gap-4">
                    <span className="font-mono text-xs text-[#8E8276] group-hover:text-[#8A5A3C] transition-colors">
                      {service.number}
                    </span>
                    <h3 className="font-display text-2xl tracking-[-0.02em] text-[#0E0C0B] transition-transform duration-300 ease-out group-hover:translate-x-1">
                      {service.title}
                    </h3>
                  </div>
                  <div className="lg:col-span-5 text-sm text-[#4E433B] leading-relaxed">
                    {service.summary}
                  </div>
                  <div className="lg:col-span-3 flex flex-col justify-between items-start lg:items-end gap-2">
                    <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#6B5F55]">
                      {service.typicalTimeline}
                    </span>
                    <Link
                      href="/contact"
                      className="text-xs font-medium text-[#0E0C0B] inline-flex items-center gap-1 group-hover:text-[#8A5A3C] transition-colors"
                    >
                      Enquire{" "}
                      <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </Link>
                  </div>
                </div>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </div>
      </section>

      {/* 4. SELECTED WORK GRID (Dark Cocoa #3B2418) */}
      <section className="bg-[#3B2418] text-[#F7F3EC] border-b border-[#533829]">
        <div className="mx-auto max-w-7xl px-4 sm:px-8 py-14 sm:py-20 lg:py-28">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 pb-9 sm:pb-12">
            <div>
              <Reveal distance={10}>
                <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#C8B8A6]">
                  Selected Work
                </p>
              </Reveal>
              <TextReveal
                as="h2"
                delay={0.05}
                text="Proof-audited campaigns with measurable commercial lift."
                className="mt-2 font-display text-3xl sm:text-5xl tracking-[-0.03em] text-[#F7F3EC] max-w-2xl leading-[1.08]"
              />
            </div>
            <Reveal delay={0.14} direction="left" distance={12} className="self-start md:self-auto">
              <Link
                href="/work"
                className="group inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.14em] text-[#F7F3EC] border-b border-[#C8B8A6] pb-1 hover:border-[#F7F3EC] transition-colors"
              >
                View archive{" "}
                <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>
            </Reveal>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {site.caseStudies.slice(0, 4).map((study, idx) => {
              const span = idx === 0 || idx === 3 ? "lg:col-span-7" : "lg:col-span-5";
              return (
                <div key={study.slug} className={span}>
                  <CaseStudyCard study={study} index={idx} featured={idx === 0 || idx === 3} />
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. HOW WE WORK IN 4 STEPS (Cream #F7F3EC) */}
      <section className="bg-[#F7F3EC] border-b border-[#DFD7CA]">
        <div className="mx-auto max-w-7xl px-4 sm:px-8 py-14 sm:py-20 lg:py-28">
          <div className="max-w-2xl pb-9 sm:pb-12">
            <Reveal distance={10}>
              <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#6B5F55]">
                Operating Rhythm
              </p>
            </Reveal>
            <TextReveal
              as="h2"
              delay={0.05}
              text="Four disciplined steps from brief to INR settlement."
              className="mt-2 font-display text-3xl sm:text-5xl tracking-[-0.03em] text-[#0E0C0B] leading-[1.08]"
            />
          </div>

          <StaggerGroup
            stagger={0.07}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 border-t border-l border-[#DFD7CA]"
          >
            {site.process.map((step) => (
              <StaggerItem
                key={step.number}
                y={18}
                className="group border-r border-b border-[#DFD7CA] bg-[#FFFFFF] p-6 sm:p-7 flex flex-col justify-between min-h-[210px] sm:min-h-[250px] transition-colors duration-300 hover:bg-[#FAF7F2]"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs uppercase tracking-[0.16em] text-[#8A5A3C]">
                    Step {step.number}
                  </span>
                  <span
                    className="h-2 w-2 border border-[#DFD7CA] transition-all duration-300 group-hover:bg-[#8A5A3C] group-hover:border-[#8A5A3C]"
                    aria-hidden="true"
                  />
                </div>
                <div className="mt-6 sm:mt-8 space-y-2.5">
                  <h3 className="font-display text-xl tracking-[-0.02em] text-[#0E0C0B]">
                    {step.title}
                  </h3>
                  <p className="text-sm text-[#4E433B] leading-relaxed">
                    {step.description}
                  </p>
                </div>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </div>
      </section>

      {/* 6. CREATOR NETWORK PREVIEW (Ink Black #0E0C0B) */}
      <section className="bg-[#0E0C0B] text-[#F7F3EC] border-b border-[#2C241E]">
        <div className="mx-auto max-w-7xl px-4 sm:px-8 py-14 sm:py-20 lg:py-28">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 pb-9 sm:pb-12">
            <div>
              <Reveal distance={10}>
                <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#A99D91]">
                  The Roster
                </p>
              </Reveal>
              <TextReveal
                as="h2"
                delay={0.05}
                text="Category voices audiences actually listen to."
                className="mt-2 font-display text-3xl sm:text-5xl tracking-[-0.03em] text-[#F7F3EC] max-w-2xl leading-[1.08]"
              />
            </div>
            <Reveal delay={0.14} direction="left" distance={12} className="self-start md:self-auto">
              <Link
                href="/creators"
                className="group h-11 px-5 inline-flex items-center gap-2 border border-[#453930] text-xs uppercase tracking-[0.12em] text-[#F7F3EC] rounded-[2px] hover:border-[#F7F3EC] hover:bg-[#1A1614] transition-all duration-200"
              >
                Join as a creator{" "}
                <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1" />
              </Link>
            </Reveal>
          </div>

          <StaggerGroup
            stagger={0.065}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5"
          >
            {site.featuredCreators.map((creator) => (
              <StaggerItem key={creator.handle} y={18}>
                <div className="group h-full border border-[#2C241E] bg-[#151210] p-6 rounded-[2px] flex flex-col justify-between min-h-[195px] sm:min-h-[210px] transition-all duration-300 ease-out hover:-translate-y-1 hover:border-[#8A5A3C]/70 hover:bg-[#191512]">
                  <div>
                    <div className="flex items-center justify-between text-[11px] font-mono text-[#A99D91]">
                      <span>{creator.city}</span>
                      <span className="group-hover:text-[#F7F3EC] transition-colors">
                        {creator.engagement} ER
                      </span>
                    </div>
                    <h3 className="mt-4 font-display text-xl text-[#F7F3EC] tracking-[-0.02em]">
                      {creator.name}
                    </h3>
                    <p className="text-xs font-mono text-[#A99D91] mt-0.5">{creator.handle}</p>
                  </div>
                  <div className="mt-6 pt-4 border-t border-[#2C241E] flex items-center justify-between text-xs">
                    <span className="text-[#C7BBB0]">{creator.niche}</span>
                    <span className="font-mono text-[#F7F3EC] tabular-nums">
                      {creator.followers}
                    </span>
                  </div>
                </div>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </div>
      </section>

      {/* 7. BRAND LOGOS MARQUEE (Cream #F7F3EC) */}
      <section aria-label="Selected client brands">
        <EditorialMarquee items={site.clientLogos} />
      </section>

      {/* 8. TESTIMONIAL (White #FFFFFF) */}
      <section className="bg-[#FFFFFF] border-b border-[#DFD7CA]">
        <div className="mx-auto max-w-5xl px-4 sm:px-8 py-14 sm:py-20 lg:py-28">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 sm:gap-8 items-start">
            <Reveal direction="right" distance={14} className="md:col-span-2">
              <TvMark size={38} className="text-[#3B2418]" />
            </Reveal>
            <div className="md:col-span-10 space-y-6">
              <TextReveal
                as="blockquote"
                stagger={0.018}
                text={`“${site.testimonial.quote}”`}
                className="font-display text-2xl sm:text-4xl leading-[1.22] tracking-[-0.025em] text-[#0E0C0B]"
              />
              <DrawRule delay={0.18} />
              <Reveal
                delay={0.22}
                distance={10}
                className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs"
              >
                <span className="font-medium text-[#0E0C0B]">{site.testimonial.author}</span>
                <span className="text-[#8E8276]">/</span>
                <span className="text-[#6B5F55]">
                  {site.testimonial.title}, {site.testimonial.company}
                </span>
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      {/* 9. CLOSING CTA (Dark Cocoa #3B2418) */}
      <section className="bg-[#3B2418] text-[#F7F3EC]">
        <div className="mx-auto max-w-7xl px-4 sm:px-8 py-14 sm:py-20 lg:py-28">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 sm:gap-8 items-end">
            <div className="lg:col-span-8 space-y-4">
              <Reveal distance={10}>
                <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#C8B8A6]">
                  {site.closingCta.eyebrow}
                </p>
              </Reveal>
              <TextReveal
                as="h2"
                delay={0.06}
                text={site.closingCta.headline}
                className="font-display font-bold text-3xl sm:text-5xl lg:text-6xl leading-[1.05] tracking-[-0.03em]"
              />
              <Reveal delay={0.18} distance={14}>
                <p className="text-sm sm:text-base text-[#D3C4B4] max-w-xl leading-relaxed pt-1">
                  {site.closingCta.body}
                </p>
              </Reveal>
            </div>
            <Reveal delay={0.22} distance={14} className="lg:col-span-4 flex lg:justify-end">
              <Link
                href="/contact"
                className="group w-full sm:w-auto h-12 sm:h-13 px-7 sm:px-8 inline-flex items-center justify-center gap-2.5 bg-[#F7F3EC] text-[#0E0C0B] text-sm font-semibold rounded-[2px] hover:bg-[#FFFFFF] active:scale-[0.985] transition-all duration-200"
              >
                {site.closingCta.buttonLabel}
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                  strokeWidth={1.75}
                />
              </Link>
            </Reveal>
          </div>
        </div>
      </section>
    </div>
  );
}
