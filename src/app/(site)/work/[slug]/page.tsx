import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { getCaseStudyPhoto, getEditorialCaseStudy } from "@/content/site";
import { getSiteContent } from "@/lib/data/repository";
import {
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
  const currentIdx = site.caseStudies.findIndex((c) => c.slug === slug);
  const rawStudy = site.caseStudies[currentIdx];
  if (!rawStudy) notFound();
  const study = getEditorialCaseStudy(rawStudy);

  const heroPhoto = getCaseStudyPhoto(study.slug, currentIdx);
  const rawNext = site.caseStudies[(currentIdx + 1) % site.caseStudies.length];
  const nextStudy = rawNext ? getEditorialCaseStudy(rawNext) : null;

  return (
    <div>
      {/* Full-bleed campaign still hero */}
      <section className="relative min-h-[64vh] sm:min-h-[72vh] bg-[#111010] text-white flex items-end overflow-hidden">
        <Image
          src={heroPhoto}
          alt={`${study.brand} — ${study.title}`}
          fill
          sizes="100vw"
          priority
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#111010]/92 via-[#111010]/45 to-[#111010]/40" />
        <div className="relative z-10 mx-auto max-w-6xl w-full px-5 sm:px-8 pt-32 pb-12 sm:pb-16 space-y-5">
          <Reveal immediate distance={8}>
            <Link
              href="/work"
              className="group inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.16em] text-white/75 hover:text-white transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-1" />
              Back to lookbook
            </Link>
          </Reveal>

          <Reveal immediate delay={0.05} distance={10}>
            <div className="flex flex-wrap items-center gap-2 text-xs text-white/80">
              <span className="px-3 py-1 rounded-full bg-white/15 backdrop-blur-sm border border-white/20">
                {study.category}
              </span>
              <span className="px-3 py-1 rounded-full bg-black/35 backdrop-blur-sm border border-white/15">
                {study.brand} · {study.city}
              </span>
            </div>
          </Reveal>

          <TextReveal
            as="h1"
            immediate
            delay={0.08}
            text={study.title}
            className="font-display font-light text-3xl sm:text-5xl lg:text-6xl leading-[1.06] tracking-[-0.03em] max-w-4xl"
          />

          <Reveal immediate delay={0.2} distance={12}>
            <p className="text-base sm:text-lg text-white/78 max-w-2xl leading-relaxed">
              {study.summary}
            </p>
          </Reveal>
        </div>
      </section>

      {/* Clean narrative + creative direction (no inflated metric blocks) */}
      <section className="bg-[#FAF8F5] text-[#111010]">
        <div className="mx-auto max-w-6xl px-5 sm:px-8 py-16 sm:py-24 grid lg:grid-cols-12 gap-12">
          <div className="lg:col-span-7 space-y-12">
            <Reveal distance={16} className="space-y-3">
              <p className="text-[11px] uppercase tracking-[0.2em] text-[#9A7B5C] font-medium">
                The Brief
              </p>
              <p className="text-base sm:text-[17px] text-[#3A3632] leading-relaxed">
                {study.challenge}
              </p>
            </Reveal>

            <div className="space-y-4">
              <Reveal distance={12}>
                <p className="text-[11px] uppercase tracking-[0.2em] text-[#9A7B5C] font-medium">
                  Creative Approach
                </p>
              </Reveal>
              <StaggerGroup stagger={0.07} className="divide-y divide-[#E6E1D9] border-t border-[#E6E1D9]">
                {study.approach.map((item) => (
                  <StaggerItem
                    key={item}
                    y={12}
                    className="py-4 text-[15px] text-[#3A3632] leading-relaxed"
                  >
                    {item}
                  </StaggerItem>
                ))}
              </StaggerGroup>
            </div>
          </div>

          <Reveal delay={0.1} distance={18} className="lg:col-span-5">
            <div className="bg-white border border-[#E6E1D9] rounded-[10px] p-6 sm:p-8 space-y-6 lg:sticky lg:top-24">
              <div className="space-y-1">
                <p className="text-[11px] uppercase tracking-[0.2em] text-[#9A7B5C] font-medium">
                  Campaign Focus
                </p>
                <p className="font-display text-2xl font-normal text-[#111010]">
                  {study.brand}
                </p>
                <p className="text-xs text-[#68625B]">{study.city}</p>
              </div>

              <div className="pt-5 border-t border-[#E6E1D9]">
                <p className="text-[11px] uppercase tracking-[0.18em] text-[#68625B] mb-3">
                  Formats &amp; Deliverables
                </p>
                <ul className="space-y-2.5">
                  {study.deliverables.map((d) => (
                    <li key={d} className="flex items-start gap-2.5 text-sm text-[#3A3632]">
                      <Check className="h-4 w-4 text-[#9A7B5C] shrink-0 mt-0.5" />
                      <span>{d}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <Link
                href="/contact"
                className="group w-full h-12 inline-flex items-center justify-center gap-2 bg-[#111010] text-white text-sm font-medium rounded-full hover:bg-[#2B2724] transition-all"
              >
                Create something similar
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      {nextStudy && nextStudy.slug !== study.slug ? (
        <section className="bg-[#111010] text-white border-t border-white/10">
          <div className="mx-auto max-w-6xl px-5 sm:px-8 py-14 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-[11px] uppercase tracking-[0.2em] text-white/55">Next story</p>
              <h2 className="mt-1 font-display font-light text-2xl sm:text-3xl">
                {nextStudy.brand} — {nextStudy.title}
              </h2>
            </div>
            <Link
              href={`/work/${nextStudy.slug}`}
              className="group inline-flex items-center justify-center gap-2 text-xs uppercase tracking-[0.14em] font-medium text-white border border-white/25 rounded-full px-6 py-3 hover:bg-white hover:text-[#111010] transition-colors shrink-0"
            >
              Read next
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        </section>
      ) : null}
    </div>
  );
}
