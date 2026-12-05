import type { Metadata } from "next";
import Link from "next/link";
import { CreatorApplicationForm } from "@/components/site/CreatorApplicationForm";
import {
  DrawRule,
  Reveal,
  StaggerGroup,
  StaggerItem,
  TextReveal,
} from "@/components/site/MotionPrimitives";

export const metadata: Metadata = {
  title: "Join as a Creator",
  description:
    "Apply to join the Fosters Media creator network. Clear briefs, verified store visits, dedicated portal, and reliable INR payouts.",
};

export default function CreatorsPage() {
  return (
    <div>
      <section className="bg-[#0E0C0B] text-[#F7F3EC] border-b border-[#2C241E]">
        <div className="mx-auto max-w-7xl px-4 sm:px-8 py-14 sm:py-20 lg:py-28">
          <Reveal immediate delay={0.03} distance={10}>
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#A99D91]">
              For Creators
            </p>
          </Reveal>
          <TextReveal
            as="h1"
            immediate
            delay={0.07}
            italicTailWords={3}
            text="Briefs you can read in two minutes. Payouts you never have to chase."
            className="mt-3 font-display font-medium text-3xl sm:text-6xl leading-[1.03] tracking-[-0.035em] max-w-4xl"
          />
          <Reveal immediate delay={0.24} distance={14}>
            <p className="mt-5 text-base text-[#C7BBB0] max-w-2xl leading-relaxed">
              Once accepted into the Fosters Media roster, you receive your own Creator
              Portal showing assigned campaigns, store visit schedules, proof status, and
              live UPI/bank settlement tracking in INR.
            </p>
          </Reveal>
        </div>
      </section>

      <section className="bg-[#F7F3EC] py-12 sm:py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-8 grid lg:grid-cols-12 gap-10 sm:gap-12">
          <div className="lg:col-span-5 space-y-7 sm:space-y-8">
            <Reveal distance={16} className="space-y-4">
              <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#8A5A3C]">
                What we look for
              </p>
              <h2 className="font-display text-3xl tracking-[-0.02em] text-[#0E0C0B]">
                Specificity over mass reach.
              </h2>
              <p className="text-sm text-[#4E433B] leading-relaxed">
                We cast category specialists—coffee regulars, skincare diarists, regional
                home cooks, horology enthusiasts, and neighbourhood reviewers—from 10K to
                500K followers across India.
              </p>
            </Reveal>

            <DrawRule />

            <StaggerGroup stagger={0.065} className="space-y-4">
              {[
                "Written deliverables & agreed INR fee before every visit.",
                "Upload 3 visit proofs & story log directly from mobile.",
                "Transparent approval timeline & downloadable PDF settlement statements.",
                "Already invited? Sign in directly via the Creator Portal.",
              ].map((line, i) => (
                <StaggerItem key={line} y={10} className="flex gap-3 text-sm text-[#2E2620]">
                  <span className="font-mono text-xs text-[#8A5A3C]">0{i + 1}</span>
                  <span>{line}</span>
                </StaggerItem>
              ))}
            </StaggerGroup>

            <Reveal delay={0.14} className="pt-2">
              <Link
                href="/login"
                className="text-xs uppercase tracking-[0.14em] text-[#0E0C0B] underline underline-offset-4 hover:text-[#8A5A3C] transition-colors"
              >
                Already on the roster? Creator Login →
              </Link>
            </Reveal>
          </div>

          <Reveal delay={0.12} distance={18} className="lg:col-span-7">
            <CreatorApplicationForm />
          </Reveal>
        </div>
      </section>
    </div>
  );
}
