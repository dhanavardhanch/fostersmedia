import type { Metadata } from "next";
import Image from "next/image";
import { getSiteContent } from "@/lib/data/repository";
import { ContactEnquiryForm } from "@/components/site/ContactEnquiryForm";
import {
  Reveal,
  StaggerGroup,
  StaggerItem,
  TextReveal,
} from "@/components/site/MotionPrimitives";

export const metadata: Metadata = {
  title: "Start a Campaign",
  description:
    "Tell Fosters Media about your upcoming launch, store visits, or creator campaign.",
};

export default async function ContactPage() {
  const site = await getSiteContent();

  return (
    <div>
      <section className="relative min-h-[48vh] sm:min-h-[54vh] bg-[#111010] text-white flex items-end overflow-hidden">
        <Image
          src="/images/hero-visit.jpg"
          alt="Indian influencer visiting cafe and shooting photos for Instagram"
          fill
          sizes="100vw"
          priority
          className="object-cover object-[70%_center]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#111010]/92 via-[#111010]/50 to-[#111010]/40" />
        <div className="relative z-10 mx-auto max-w-7xl w-full px-5 sm:px-8 pt-32 pb-12 sm:pb-16 space-y-3">
          <Reveal immediate distance={10}>
            <p className="text-[11px] uppercase tracking-[0.22em] text-[#D4BE9F]">
              Start a Campaign
            </p>
          </Reveal>
          <TextReveal
            as="h1"
            immediate
            delay={0.05}
            text="Bring real creators to your space."
            className="font-display font-light text-4xl sm:text-6xl leading-[1.04] tracking-[-0.03em] max-w-3xl"
          />
          <Reveal immediate delay={0.16} distance={12}>
            <p className="text-base text-white/78 max-w-xl">
              Tell us about your cafe, store, brand, or upcoming launch. We will match local
              influencers to visit, shoot Stories, and share them on Instagram.
            </p>
          </Reveal>
        </div>
      </section>

      <section className="bg-[#FAF8F5] py-14 sm:py-20 lg:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 grid lg:grid-cols-12 gap-12">
          <div className="lg:col-span-5 space-y-8">
            <Reveal distance={14} className="space-y-2">
              <p className="text-[11px] uppercase tracking-[0.2em] text-[#9A7B5C] font-medium">
                Direct Desk
              </p>
              <p className="text-xl font-display font-normal text-[#111010]">
                {site.contact.email}
              </p>
              <p className="text-sm text-[#5A544E]">{site.contact.phone}</p>
            </Reveal>

            <StaggerGroup stagger={0.07} className="border-t border-[#E6E1D9] pt-6 space-y-5">
              {site.contact.offices.map((o) => (
                <StaggerItem key={o.city} y={12}>
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#111010]">
                    {o.city}
                  </p>
                  <p className="mt-1 text-sm text-[#5A544E] leading-relaxed">{o.address}</p>
                </StaggerItem>
              ))}
            </StaggerGroup>
          </div>

          <Reveal delay={0.1} distance={18} className="lg:col-span-7">
            <ContactEnquiryForm />
          </Reveal>
        </div>
      </section>
    </div>
  );
}
