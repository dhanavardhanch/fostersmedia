import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { CreatorApplicationForm } from "@/components/site/CreatorApplicationForm";
import {
  Reveal,
  StaggerGroup,
  StaggerItem,
  TextReveal,
} from "@/components/site/MotionPrimitives";

export const metadata: Metadata = {
  title: "Join as a Creator",
  description:
    "Visit local cafes, stores, salons, and events, share candid photos & Stories on Instagram, and get paid cleanly through Fosters Media.",
};

export default function CreatorsPage() {
  return (
    <div>
      <section className="relative min-h-[54vh] sm:min-h-[60vh] bg-[#111010] text-white flex items-end overflow-hidden">
        <Image
          src="/images/work-boutique.jpg"
          alt="Indian influencer filming a boutique visit on smartphone for Instagram Stories"
          fill
          sizes="100vw"
          priority
          className="object-cover object-[46%_center]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#111010]/92 via-[#111010]/45 to-[#111010]/35" />
        <div className="relative z-10 mx-auto max-w-7xl w-full px-5 sm:px-8 pt-32 pb-12 sm:pb-16 space-y-4">
          <Reveal immediate distance={10}>
            <p className="text-[11px] uppercase tracking-[0.22em] text-[#D4BE9F]">
              Founding Creator Roster
            </p>
          </Reveal>
          <TextReveal
            as="h1"
            immediate
            delay={0.05}
            text="Visit great places. Share Stories on Instagram. Get paid."
            className="font-display font-light text-3xl sm:text-6xl leading-[1.04] tracking-[-0.03em] max-w-3xl"
          />
          <Reveal immediate delay={0.18} distance={12}>
            <p className="text-base text-white/78 max-w-xl leading-relaxed">
              Get invited to real cafes, boutiques, salons, and launch nights in your city.
              Snap candid photos &amp; Stories, post them on Instagram, upload proof in your
              portal, and receive on-time payouts.
            </p>
          </Reveal>
        </div>
      </section>

      <section className="bg-[#FAF8F5] py-14 sm:py-20 lg:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 grid lg:grid-cols-12 gap-12">
          <div className="lg:col-span-5 space-y-8">
            <Reveal distance={16} className="space-y-4">
              <p className="text-[11px] uppercase tracking-[0.2em] text-[#9A7B5C] font-medium">
                Who we look for
              </p>
              <h2 className="font-display font-light text-3xl sm:text-4xl text-[#111010]">
                Original taste over follower size.
              </h2>
              <p className="text-sm sm:text-[15px] text-[#5A544E] leading-relaxed">
                Whether you document neighbourhood coffee bars, daily skincare rituals,
                home dining tables, watches, travel, or design — if your audience genuinely
                trusts your eye, we want to know you.
              </p>
            </Reveal>

            <StaggerGroup stagger={0.065} className="border-t border-[#E6E1D9] pt-6 space-y-4">
              {[
                "Invited to real cafes, stores, salons, and events in your neighbourhood.",
                "Shoot authentic photos, Stories & Reels on your phone and post to Instagram.",
                "Upload visit proof using your private Campaign PIN and get paid on time.",
              ].map((line) => (
                <StaggerItem key={line} y={10} className="flex items-start gap-3 text-sm text-[#3A3632]">
                  <span className="mt-2 h-1.5 w-1.5 rounded-full bg-[#9A7B5C] shrink-0" />
                  <span>{line}</span>
                </StaggerItem>
              ))}
            </StaggerGroup>

            <Reveal delay={0.14} className="pt-2">
              <Link
                href="/login"
                className="text-xs font-medium uppercase tracking-[0.14em] text-[#111010] underline underline-offset-4 hover:text-[#9A7B5C] transition-colors"
              >
                Already assigned a campaign? Creator Login →
              </Link>
            </Reveal>
          </div>

          <Reveal delay={0.1} distance={18} className="lg:col-span-7">
            <CreatorApplicationForm />
          </Reveal>
        </div>
      </section>
    </div>
  );
}
