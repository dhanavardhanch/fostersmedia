import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getSiteContent } from "@/lib/data/repository";
import {
  Reveal,
  StaggerGroup,
  StaggerItem,
  TextReveal,
} from "@/components/site/MotionPrimitives";

export const metadata: Metadata = {
  title: "About",
  description:
    "Fosters Media connects local Indian influencers with real-world cafes, stores, salons, and events to capture authentic Instagram photos, Stories, and Reels.",
};

export default async function AboutPage() {
  const site = await getSiteContent();

  return (
    <div>
      {/* Full-bleed photographic hero */}
      <section className="relative min-h-[56vh] sm:min-h-[64vh] bg-[#111010] text-white flex items-end overflow-hidden">
        <Image
          src="/images/work-event.jpg"
          alt="Two young Indian creators capturing an Instagram Story at an evening launch pop-up"
          fill
          sizes="100vw"
          priority
          className="object-cover object-[56%_center]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#111010]/90 via-[#111010]/45 to-[#111010]/40" />
        <div className="relative z-10 mx-auto max-w-7xl w-full px-5 sm:px-8 pt-32 pb-12 sm:pb-16 space-y-4">
          <Reveal immediate distance={10}>
            <p className="text-[11px] uppercase tracking-[0.22em] text-[#D4BE9F]">
              About Fosters Media
            </p>
          </Reveal>
          <TextReveal
            as="h1"
            immediate
            delay={0.05}
            text="Real visits. Real Instagram buzz."
            className="font-display font-light text-4xl sm:text-6xl leading-[1.04] tracking-[-0.03em] max-w-3xl"
          />
          <Reveal immediate delay={0.18} distance={12}>
            <p className="text-base text-white/78 max-w-xl leading-relaxed">
              We connect local Indian influencers with real cafes, boutiques, salons, and
              launch events—turning genuine in-person visits into tagged photos, Stories, and
              Reels on Instagram.
            </p>
          </Reveal>
        </div>
      </section>

      {/* Founding thesis + official logo */}
      <section className="bg-[#FAF8F5] text-[#111010]">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 py-16 sm:py-24 grid lg:grid-cols-12 gap-10 sm:gap-14 items-center">
          <Reveal className="lg:col-span-4 flex flex-col items-start gap-4">
            <div className="bg-white border border-[#E6E1D9] rounded-[10px] p-6 sm:p-8 inline-flex flex-col items-center">
              <Image
                src="/brand/logo.png"
                alt="Fosters Media wolf in tuxedo on retro TV"
                width={200}
                height={200}
                className="w-40 h-40 sm:w-48 sm:h-48 object-contain mix-blend-multiply"
              />
            </div>
            <p className="text-xs uppercase tracking-[0.16em] text-[#68625B]">
              The House Emblem
            </p>
          </Reveal>

          <div className="lg:col-span-8 space-y-6 text-[16px] sm:text-[17px] text-[#3A3632] leading-relaxed">
            <Reveal distance={14}>
              <p>
                People discover their next favourite cafe, store, salon, or weekend spot when
                someone they follow on Instagram actually visits it and posts a Story. Not
                from scripted studio ads shipped in a box.
              </p>
            </Reveal>
            <Reveal delay={0.08} distance={14}>
              <p>
                Fosters Media makes on-ground influencer campaigns effortless for both sides:
                brands get real local creators walking through the door, shooting candid
                photos, Stories, and Reels straight to Instagram; creators get clear visit
                slots, a simple mobile portal to drop their Story proof, and fast payouts
                without endless WhatsApp follow-ups.
              </p>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="bg-white border-t border-[#E6E1D9]">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 py-16 sm:py-24 space-y-16">
          <StaggerGroup stagger={0.08} className="grid grid-cols-1 md:grid-cols-3 gap-8 sm:gap-10">
            {[
              {
                label: "Taste",
                title: "Voices with real authority",
                body: "We choose creators for the warmth of their community and visual sensibility — never inflated vanity reach.",
              },
              {
                label: "Craft",
                title: "Real moments, verified",
                body: "Every store visit, tasting, or routine story is captured authentically and reviewed carefully before release.",
              },
              {
                label: "Respect",
                title: "Fair, timely settlements",
                body: "Clear briefs upfront, private portal access per campaign, and clean on-time payouts with zero friction.",
              },
            ].map((item) => (
              <StaggerItem key={item.label} y={14} className="pt-6 border-t border-[#E6E1D9] space-y-3">
                <span className="text-[11px] uppercase tracking-[0.2em] text-[#9A7B5C] font-medium">
                  {item.label}
                </span>
                <h2 className="font-display text-2xl font-normal text-[#111010]">
                  {item.title}
                </h2>
                <p className="text-sm text-[#68625B] leading-relaxed">{item.body}</p>
              </StaggerItem>
            ))}
          </StaggerGroup>

          <div className="pt-12 border-t border-[#E6E1D9] flex flex-col md:flex-row md:items-end justify-between gap-8">
            <div className="grid sm:grid-cols-2 gap-8">
              {site.contact.offices.map((office) => (
                <div key={office.city} className="space-y-1">
                  <p className="text-xs uppercase tracking-[0.16em] text-[#9A7B5C] font-medium">
                    {office.city}
                  </p>
                  <p className="text-sm text-[#3A3632]">{office.address}</p>
                </div>
              ))}
            </div>
            <Link
              href="/contact"
              className="group h-12 px-7 inline-flex items-center justify-center gap-2 bg-[#111010] text-white text-sm font-medium rounded-full hover:bg-[#2B2724] transition-all shrink-0"
            >
              Start a campaign
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
