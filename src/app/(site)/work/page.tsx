import type { Metadata } from "next";
import Image from "next/image";
import { getSiteContent } from "@/lib/data/repository";
import { CaseStudyCard, Reveal, TextReveal } from "@/components/site/MotionPrimitives";

export const metadata: Metadata = {
  title: "Selected Work",
  description:
    "Real influencer visits, candid photos, Instagram Stories, and Reels across cafes, boutiques, salons, and dining.",
};

export const dynamic = "force-dynamic";

export default async function WorkListPage() {
  const site = await getSiteContent();

  return (
    <div>
      <section className="relative min-h-[50vh] sm:min-h-[56vh] bg-[#111010] text-white flex items-end overflow-hidden">
        <Image
          src="/images/work-boutique.jpg"
          alt="Indian creator shooting boutique display on smartphone for Instagram"
          fill
          sizes="100vw"
          priority
          className="object-cover object-[46%_center]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#111010]/92 via-[#111010]/50 to-[#111010]/40" />
        <div className="relative z-10 mx-auto max-w-7xl w-full px-5 sm:px-8 pt-32 pb-12 sm:pb-16 space-y-3">
          <Reveal immediate distance={10}>
            <p className="text-[11px] uppercase tracking-[0.22em] text-[#D4BE9F]">Lookbook</p>
          </Reveal>
          <TextReveal
            as="h1"
            immediate
            delay={0.05}
            text="Selected Work"
            className="font-display font-light text-4xl sm:text-6xl leading-[1.04] tracking-[-0.03em]"
          />
          <Reveal immediate delay={0.16} distance={12}>
            <p className="text-base text-white/78 max-w-xl">
              On-ground influencer visits turned into authentic photos, tagged Instagram
              Stories, and Reels across cafes, boutiques, skincare, and dining.
            </p>
          </Reveal>
        </div>
      </section>

      <section className="bg-[#FAF8F5] py-14 sm:py-20 lg:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 space-y-6">
          {site.caseStudies.map((study, idx) => (
            <CaseStudyCard
              key={study.slug}
              study={study}
              index={idx}
              aspect={idx % 2 === 0 ? "wide" : "landscape"}
            />
          ))}
        </div>
      </section>
    </div>
  );
}
