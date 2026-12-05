import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getSiteContent } from "@/lib/data/repository";
import {
  DrawRule,
  HeroPlate,
  Reveal,
  StaggerGroup,
  StaggerItem,
  TextReveal,
} from "@/components/site/MotionPrimitives";

export const metadata: Metadata = {
  title: "About",
  description:
    "Fosters Media is an Indian creator campaign agency built around audience audits, verified on-ground visits, and transparent INR settlements.",
};

export default async function AboutPage() {
  const site = await getSiteContent();

  return (
    <div>
      <section className="bg-[#0E0C0B] text-[#F7F3EC] border-b border-[#2C241E]">
        <div className="mx-auto max-w-7xl px-4 sm:px-8 py-14 sm:py-20 lg:py-28 grid lg:grid-cols-12 gap-10 sm:gap-12 items-end">
          <div className="lg:col-span-8 space-y-5">
            <Reveal immediate delay={0.03} distance={10}>
              <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#A99D91]">
                About Fosters Media
              </p>
            </Reveal>
            <TextReveal
              as="h1"
              immediate
              delay={0.07}
              italicTailWords={2}
              text="Sharp instinct. Black-tie execution."
              className="font-display font-medium text-4xl sm:text-6xl leading-[1.03] tracking-[-0.035em]"
            />
            <Reveal immediate delay={0.22} distance={14}>
              <p className="text-base text-[#C7BBB0] max-w-2xl leading-relaxed">
                We started Fosters Media because creator marketing in India suffered from two
                avoidable failures: brands paying for inflated vanity reach, and serious
                creators chasing invoices for ninety days.
              </p>
            </Reveal>
          </div>
          <HeroPlate className="lg:col-span-4 flex lg:justify-end">
            <div className="bg-[#F7F3EC] p-5 border border-[#3E332B] rounded-[3px] inline-block">
              <Image
                src="/brand/logo.png"
                alt="Fosters Media wolf emblem"
                width={220}
                height={220}
                className="w-44 h-44 sm:w-48 sm:h-48 object-contain mix-blend-multiply"
              />
            </div>
          </HeroPlate>
        </div>
      </section>

      <section className="bg-[#F7F3EC] border-b border-[#DFD7CA]">
        <div className="mx-auto max-w-7xl px-4 sm:px-8 py-14 sm:py-20 grid lg:grid-cols-12 gap-8 sm:gap-12">
          <Reveal direction="right" distance={14} className="lg:col-span-4">
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#6B5F55]">
              Our Operating Thesis
            </p>
          </Reveal>
          <div className="lg:col-span-8 space-y-6 text-base text-[#2E2620] leading-relaxed">
            <Reveal delay={0.06} distance={16}>
              <p>
                Our house mascot is a wolf in a black tuxedo for a reason. Good casting
                requires street instinct—knowing which neighbourhood coffee reviewer,
                collector, or home chef genuinely moves buying decisions. Good campaign
                delivery requires black-tie discipline: written briefs, scheduled store
                slots, three mandatory proofs per visit, and timely bank transfers.
              </p>
            </Reveal>
            <Reveal delay={0.14} distance={16}>
              <p>
                Every campaign runs on our internal platform. Brands see committed vs. paid
                budgets in Indian Rupees down to the last rupee; producers review proof
                galleries before releasing payouts; creators see their schedule and
                settlement reference numbers without sending ten WhatsApp follow-ups.
              </p>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="bg-[#FFFFFF] border-b border-[#DFD7CA]">
        <div className="mx-auto max-w-7xl px-4 sm:px-8 py-14 sm:py-20">
          <StaggerGroup
            stagger={0.08}
            className="grid grid-cols-1 md:grid-cols-3 gap-px bg-[#DFD7CA] border border-[#DFD7CA]"
          >
            {[
              {
                num: "01",
                title: "Zero inflated reach",
                body: "We audit city demographics, save rates, and comment quality before putting a handle on a client deck.",
              },
              {
                num: "02",
                title: "Proof before payout",
                body: "Every store visit or routine check-in requires at least three visual proofs plus a story log verified by our team.",
              },
              {
                num: "03",
                title: "Clean creator settlements",
                body: "Once proofs are approved, creators receive scheduled UPI or NEFT payouts with full downloadable statements.",
              },
            ].map((item) => (
              <StaggerItem
                key={item.num}
                y={18}
                className="bg-[#FFFFFF] p-6 sm:p-8 space-y-4 hover:bg-[#FAF7F2] transition-colors duration-200"
              >
                <span className="font-mono text-xs text-[#8A5A3C]">{item.num}</span>
                <h2 className="font-display text-2xl tracking-[-0.02em] text-[#0E0C0B]">
                  {item.title}
                </h2>
                <p className="text-sm text-[#4E433B] leading-relaxed">{item.body}</p>
              </StaggerItem>
            ))}
          </StaggerGroup>

          <DrawRule className="mt-14 sm:mt-16" />

          <StaggerGroup
            stagger={0.08}
            className="grid md:grid-cols-2 gap-8 pt-10 sm:pt-12"
          >
            {site.contact.offices.map((office) => (
              <StaggerItem key={office.city} className="space-y-1.5">
                <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#6B5F55]">
                  {office.city} Studio
                </p>
                <p className="text-base text-[#0E0C0B]">{office.address}</p>
              </StaggerItem>
            ))}
          </StaggerGroup>

          <Reveal delay={0.12} className="mt-10 sm:mt-12">
            <Link
              href="/contact"
              className="group h-11 px-6 inline-flex items-center gap-2 bg-[#8A5A3C] text-[#FFFFFF] text-sm font-medium rounded-[2px] hover:bg-[#73492F] active:scale-[0.985] transition-all"
            >
              Start a campaign{" "}
              <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
            </Link>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
