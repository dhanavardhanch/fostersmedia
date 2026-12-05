import type { Metadata } from "next";
import { getSiteContent } from "@/lib/data/repository";
import { ContactEnquiryForm } from "@/components/site/ContactEnquiryForm";
import {
  DrawRule,
  Reveal,
  StaggerGroup,
  StaggerItem,
  TextReveal,
} from "@/components/site/MotionPrimitives";

export const metadata: Metadata = {
  title: "Start a Campaign",
  description:
    "Brief Fosters Media on your upcoming product launch, store visits, or always-on Indian creator campaign.",
};

export default async function ContactPage() {
  const site = await getSiteContent();

  return (
    <div>
      <section className="bg-[#0E0C0B] text-[#F7F3EC] border-b border-[#2C241E]">
        <div className="mx-auto max-w-7xl px-4 sm:px-8 py-14 sm:py-20 lg:py-24">
          <Reveal immediate delay={0.03} distance={10}>
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#A99D91]">
              Start a Campaign
            </p>
          </Reveal>
          <TextReveal
            as="h1"
            immediate
            delay={0.07}
            italicTailWords={2}
            text="Brief us in ten minutes."
            className="mt-3 font-display font-medium text-4xl sm:text-6xl leading-[1.03] tracking-[-0.035em] max-w-3xl"
          />
          <Reveal immediate delay={0.2} distance={14}>
            <p className="mt-4 text-base text-[#C7BBB0] max-w-xl">
              Share your launch cities, deliverables, and INR budget range. A senior producer
              responds within one business day.
            </p>
          </Reveal>
        </div>
      </section>

      <section className="bg-[#F7F3EC] py-12 sm:py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-8 grid lg:grid-cols-12 gap-10 sm:gap-12">
          <div className="lg:col-span-5 space-y-7 sm:space-y-8">
            <Reveal distance={14} className="space-y-2">
              <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#8A5A3C]">
                Direct Desk
              </p>
              <p className="text-lg font-display text-[#0E0C0B]">{site.contact.email}</p>
              <p className="text-sm font-mono text-[#4E433B]">{site.contact.phone}</p>
            </Reveal>

            <DrawRule />

            <StaggerGroup stagger={0.07} className="space-y-5">
              {site.contact.offices.map((o) => (
                <StaggerItem key={o.city} y={12}>
                  <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#0E0C0B]">
                    {o.city}
                  </p>
                  <p className="mt-1 text-sm text-[#4E433B] leading-relaxed">{o.address}</p>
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
