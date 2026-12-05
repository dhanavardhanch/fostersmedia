import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { getSiteContent } from "@/lib/data/repository";
import {
  AnimatedCounter,
  DrawRule,
  Reveal,
  StaggerGroup,
  StaggerItem,
  TextReveal,
} from "@/components/site/MotionPrimitives";

export const dynamic = "force-dynamic";

export default async function CaseStudyDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const site = await getSiteContent();
  const study = site.caseStudies.find((c) => c.slug === slug);
  if (!study) notFound();

  const currentIdx = site.caseStudies.findIndex((c) => c.slug === slug);
  const nextStudy = site.caseStudies[(currentIdx + 1) % site.caseStudies.length];

  return (
    <div>
      <section className="bg-[#0E0C0B] text-[#F7F3EC] border-b border-[#2C241E]">
        <div className="mx-auto max-w-6xl px-4 sm:px-8 py-12 sm:py-16 lg:py-24">
          <Reveal immediate distance={8}>
            <Link
              href="/work"
              className="group inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-[0.14em] text-[#A99D91] hover:text-[#F7F3EC] transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-x-1" />{" "}
              All Case Studies
            </Link>
          </Reveal>

          <Reveal immediate delay={0.05} distance={10}>
            <div className="mt-7 sm:mt-8 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-mono uppercase tracking-[0.14em] text-[#C8B8A6]">
              <span>{study.brand}</span>
              <span>·</span>
              <span>{study.category}</span>
              <span>·</span>
              <span>{study.city}</span>
              <span>·</span>
              <span>{study.year}</span>
            </div>
          </Reveal>

          <TextReveal
            as="h1"
            immediate
            delay={0.09}
            italicTailWords={2}
            text={study.title}
            className="mt-4 font-display font-medium text-3xl sm:text-5xl lg:text-6xl leading-[1.04] tracking-[-0.035em] max-w-4xl"
          />

          <Reveal immediate delay={0.24} distance={14}>
            <p className="mt-5 sm:mt-6 text-base sm:text-lg text-[#C7BBB0] max-w-2xl leading-relaxed">
              {study.summary}
            </p>
          </Reveal>
        </div>
      </section>

      <section className="bg-[#F7F3EC] border-b border-[#DFD7CA]">
        <div className="mx-auto max-w-6xl px-4 sm:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4">
            {study.results.map((r, idx) => (
              <Reveal
                key={r.label}
                delay={idx * 0.06}
                distance={14}
                className="py-6 sm:py-8 odd:pr-4 even:pl-4 odd:border-r lg:odd:border-r-0 lg:border-r lg:last:border-r-0 border-b lg:border-b-0 [&:nth-last-child(-n+2)]:border-b-0 border-[#DFD7CA] lg:px-7 first:lg:pl-0"
              >
                <div className="font-editorial text-4xl sm:text-5xl leading-[0.95] text-[#0E0C0B] tabular-nums">
                  <AnimatedCounter value={r.value} />
                </div>
                <div className="mt-1.5 text-[11px] sm:text-xs uppercase tracking-[0.12em] text-[#6B5F55]">
                  {r.label}
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-[#FFFFFF] border-b border-[#DFD7CA]">
        <div className="mx-auto max-w-6xl px-4 sm:px-8 py-12 sm:py-16 lg:py-24 grid lg:grid-cols-12 gap-10 sm:gap-12">
          <div className="lg:col-span-7 space-y-10">
            <Reveal distance={16}>
              <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#8A5A3C]">
                The Challenge
              </p>
              <p className="mt-3 text-base text-[#2E2620] leading-relaxed">{study.challenge}</p>
            </Reveal>

            <div>
              <Reveal distance={12}>
                <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#8A5A3C]">
                  Execution &amp; Proof Strategy
                </p>
              </Reveal>
              <StaggerGroup stagger={0.07} className="mt-4 space-y-4">
                {study.approach.map((item, i) => (
                  <StaggerItem
                    key={item}
                    y={12}
                    className="flex gap-4 border-t border-[#EFE9DF] pt-4 text-sm text-[#2E2620] leading-relaxed"
                  >
                    <span className="font-mono text-xs text-[#8E8276]">0{i + 1}</span>
                    <span>{item}</span>
                  </StaggerItem>
                ))}
              </StaggerGroup>
            </div>

            {study.quote ? (
              <Reveal delay={0.1} direction="right" distance={14}>
                <div className="border-l-2 border-[#8A5A3C] pl-5 sm:pl-6 py-3 bg-[#FAF7F2]">
                  <p className="font-display text-lg sm:text-xl text-[#0E0C0B] leading-snug">
                    &ldquo;{study.quote.text}&rdquo;
                  </p>
                  <p className="mt-3 text-xs text-[#6B5F55]">
                    {study.quote.author} — {study.quote.role}
                  </p>
                </div>
              </Reveal>
            ) : null}
          </div>

          <Reveal delay={0.12} distance={20} className="lg:col-span-5">
            <div className="border border-[#DFD7CA] bg-[#FAF7F2] p-6 sm:p-7 rounded-[2px] space-y-6 lg:sticky lg:top-24">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#6B5F55]">
                  Headline Impact
                </p>
                <div className="mt-2 font-editorial text-5xl sm:text-6xl leading-[0.92] text-[#0E0C0B]">
                  <AnimatedCounter value={study.headlineMetric} />
                </div>
                <p className="mt-1 text-xs text-[#4E433B]">{study.headlineLabel}</p>
              </div>

              <DrawRule />

              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#6B5F55] mb-3">
                  Verified Deliverables
                </p>
                <ul className="space-y-2">
                  {study.deliverables.map((d) => (
                    <li key={d} className="flex items-center gap-2 text-sm text-[#2E2620]">
                      <Check className="h-3.5 w-3.5 text-[#8A5A3C] shrink-0" />
                      <span>{d}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <Link
                href="/contact"
                className="group w-full h-11 inline-flex items-center justify-center gap-2 bg-[#8A5A3C] text-[#FFFFFF] text-sm font-medium rounded-[2px] hover:bg-[#73492F] active:scale-[0.985] transition-all"
              >
                Plan a similar campaign{" "}
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      {nextStudy && nextStudy.slug !== study.slug ? (
        <section className="bg-[#3B2418] text-[#F7F3EC]">
          <Reveal
            distance={14}
            className="mx-auto max-w-6xl px-4 sm:px-8 py-12 sm:py-14 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#C8B8A6]">
                Next Case Study
              </p>
              <h2 className="mt-1 font-display text-2xl sm:text-3xl tracking-[-0.02em]">
                {nextStudy.brand} — {nextStudy.title}
              </h2>
            </div>
            <Link
              href={`/work/${nextStudy.slug}`}
              className="group inline-flex items-center justify-center gap-2 text-xs font-mono uppercase tracking-[0.14em] text-[#F7F3EC] border border-[#533829] px-5 py-3 hover:border-[#F7F3EC] transition-colors shrink-0"
            >
              Read Next{" "}
              <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1" />
            </Link>
          </Reveal>
        </section>
      ) : null}
    </div>
  );
}
