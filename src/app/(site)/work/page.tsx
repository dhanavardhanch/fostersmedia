import type { Metadata } from "next";
import { getSiteContent } from "@/lib/data/repository";
import { CaseStudyCard, Reveal, TextReveal } from "@/components/site/MotionPrimitives";

export const metadata: Metadata = {
  title: "Selected Work",
  description:
    "Verified Indian creator campaigns across specialty coffee, skincare, luxury horology, and artisanal dining.",
};

export const dynamic = "force-dynamic";

export default async function WorkListPage() {
  const site = await getSiteContent();

  return (
    <div>
      <section className="bg-[#0E0C0B] text-[#F7F3EC] border-b border-[#2C241E]">
        <div className="mx-auto max-w-7xl px-4 sm:px-8 py-14 sm:py-20 lg:py-24">
          <Reveal immediate delay={0.03} distance={10}>
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#A99D91]">
              Case Studies
            </p>
          </Reveal>
          <TextReveal
            as="h1"
            immediate
            delay={0.07}
            italicTailWords={1}
            text="Selected Work"
            className="mt-3 font-display font-medium text-4xl sm:text-6xl leading-[1.03] tracking-[-0.035em] max-w-3xl"
          />
          <Reveal immediate delay={0.18} distance={14}>
            <p className="mt-4 text-base text-[#C7BBB0] max-w-xl">
              Every campaign below ran on verified creator schedules, proof audits, and full
              INR budget reconciliation.
            </p>
          </Reveal>
        </div>
      </section>

      <section className="bg-[#F7F3EC] py-12 sm:py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-6">
          {site.caseStudies.map((study, idx) => (
            <div
              key={study.slug}
              className={idx % 3 === 0 ? "lg:col-span-12" : idx % 3 === 1 ? "lg:col-span-7" : "lg:col-span-5"}
            >
              <CaseStudyCard
                study={study}
                index={idx}
                layout={idx % 3 === 0 ? "wide" : "default"}
                tone={idx % 3 === 0 ? "cocoa" : idx % 3 === 1 ? "ink" : "cream"}
                featured={idx % 3 === 1}
              />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
