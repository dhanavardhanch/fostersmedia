import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { getSiteContent } from "@/lib/data/repository";
import {
  Reveal,
  StaggerGroup,
  StaggerItem,
  TextReveal,
} from "@/components/site/MotionPrimitives";

export const metadata: Metadata = {
  title: "Services",
  description:
    "Creator casting, on-ground store visit campaigns, always-on retainers, regional vernacular scale, and proof-gated INR settlement.",
};

export default async function ServicesPage() {
  const site = await getSiteContent();

  return (
    <div>
      <section className="bg-[#0E0C0B] text-[#F7F3EC] border-b border-[#2C241E]">
        <div className="mx-auto max-w-7xl px-4 sm:px-8 py-14 sm:py-20 lg:py-28">
          <Reveal immediate delay={0.03} distance={10}>
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#A99D91]">
              Services
            </p>
          </Reveal>
          <TextReveal
            as="h1"
            immediate
            delay={0.07}
            italicTailWords={2}
            text="End-to-end creator operations, built for brands that measure outcomes."
            className="mt-3 font-display font-medium text-3xl sm:text-6xl leading-[1.03] tracking-[-0.035em] max-w-4xl"
          />
          <Reveal immediate delay={0.24} distance={14}>
            <p className="mt-5 text-base text-[#C7BBB0] max-w-2xl leading-relaxed">
              Every engagement combines human casting judgement with software-enforced visit
              scheduling, 3-proof reviews, and clean INR finance tracking.
            </p>
          </Reveal>
        </div>
      </section>

      <section className="bg-[#F7F3EC]">
        <div className="mx-auto max-w-7xl px-4 sm:px-8 py-12 sm:py-16 lg:py-24 space-y-5 sm:space-y-6">
          <StaggerGroup stagger={0.08} className="space-y-5 sm:space-y-6">
            {site.services.map((service) => (
              <StaggerItem key={service.slug} y={20}>
                <div className="group bg-[#FFFFFF] border border-[#DFD7CA] hover:border-[#0E0C0B] p-6 sm:p-10 rounded-[2px] grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 transition-all duration-300 hover:-translate-y-0.5">
                  <div className="lg:col-span-5 space-y-3">
                    <span className="font-mono text-xs text-[#8A5A3C]">{service.number}</span>
                    <h2 className="font-display text-2xl sm:text-3xl tracking-[-0.02em] text-[#0E0C0B]">
                      {service.title}
                    </h2>
                    <p className="font-mono text-xs uppercase tracking-[0.12em] text-[#6B5F55]">
                      Typical timeline: {service.typicalTimeline}
                    </p>
                  </div>
                  <div className="lg:col-span-7 space-y-5">
                    <p className="text-sm sm:text-base text-[#2E2620] leading-relaxed">
                      {service.summary}
                    </p>
                    <ul className="space-y-2.5 pt-3 border-t border-[#EFE9DF]">
                      {service.deliverables.map((del) => (
                        <li key={del} className="flex items-start gap-2.5 text-sm text-[#4E433B]">
                          <Check
                            className="h-4 w-4 text-[#8A5A3C] shrink-0 mt-0.5"
                            strokeWidth={1.75}
                          />
                          <span>{del}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </StaggerItem>
            ))}
          </StaggerGroup>

          <Reveal delay={0.1} distance={20}>
            <div className="bg-[#3B2418] text-[#F7F3EC] p-6 sm:p-12 rounded-[2px] flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
              <div>
                <h3 className="font-display text-2xl sm:text-3xl tracking-[-0.02em]">
                  Need a custom city or creator brief?
                </h3>
                <p className="mt-1.5 text-sm text-[#C8B8A6]">
                  Share your product, target cities, and INR budget range for a 48-hour roster
                  estimate.
                </p>
              </div>
              <Link
                href="/contact"
                className="group w-full sm:w-auto h-11 px-6 inline-flex items-center justify-center gap-2 bg-[#8A5A3C] text-[#FFFFFF] text-sm font-medium rounded-[2px] hover:bg-[#73492F] active:scale-[0.985] transition-all shrink-0"
              >
                Start a campaign{" "}
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
