import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { getEditorialService } from "@/content/site";
import { getSiteContent } from "@/lib/data/repository";
import { Reveal, TextReveal } from "@/components/site/MotionPrimitives";

export const metadata: Metadata = {
  title: "Services",
  description:
    "On-ground influencer visits, Instagram photos, tagged Stories, Reels, and verified creator payouts across India.",
};

const PHOTOS = [
  "/images/work-event.jpg",
  "/images/hero-visit.jpg",
  "/images/work-coffee.jpg",
  "/images/work-boutique.jpg",
  "/images/work-dining.jpg",
];

export default async function ServicesPage() {
  const site = await getSiteContent();

  return (
    <div>
      <section className="relative min-h-[54vh] sm:min-h-[60vh] bg-[#111010] text-white flex items-end overflow-hidden">
        <Image
          src="/images/work-coffee.jpg"
          alt="Creator filming specialty pour-over coffee visit"
          fill
          sizes="100vw"
          priority
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#111010]/90 via-[#111010]/45 to-[#111010]/40" />
        <div className="relative z-10 mx-auto max-w-7xl w-full px-5 sm:px-8 pt-32 pb-12 sm:pb-16 space-y-4">
          <Reveal immediate distance={10}>
            <p className="text-[11px] uppercase tracking-[0.22em] text-[#D4BE9F]">Services</p>
          </Reveal>
          <TextReveal
            as="h1"
            immediate
            delay={0.05}
            text="Real venue visits, shared straight to Instagram."
            className="font-display font-light text-3xl sm:text-6xl leading-[1.04] tracking-[-0.03em] max-w-3xl"
          />
          <Reveal immediate delay={0.18} distance={12}>
            <p className="text-base text-white/78 max-w-xl leading-relaxed">
              From matching local influencers to scheduling visits, verifying Instagram
              photos &amp; Stories, and sending clean payouts — all handled in one place.
            </p>
          </Reveal>
        </div>
      </section>

      <section className="bg-[#FAF8F5]">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 py-16 sm:py-24 space-y-16 sm:space-y-24">
          {site.services.map((rawService, idx) => {
            const service = getEditorialService(rawService);
            const flip = idx % 2 === 1;
            const photo = PHOTOS[idx % PHOTOS.length];
            return (
              <Reveal
                key={service.slug}
                distance={20}
                className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-center"
              >
                <div className={flip ? "lg:col-span-6 lg:order-2" : "lg:col-span-6"}>
                  <div className="relative aspect-[16/11] w-full rounded-[10px] overflow-hidden bg-[#1B1918]">
                    <Image
                      src={photo}
                      alt={service.title}
                      fill
                      sizes="(max-width: 1024px) 100vw, 50vw"
                      className="object-cover transition-transform duration-700 hover:scale-[1.03]"
                    />
                  </div>
                </div>
                <div
                  className={
                    flip
                      ? "lg:col-span-6 lg:order-1 space-y-5"
                      : "lg:col-span-6 space-y-5"
                  }
                >
                  <p className="text-[11px] uppercase tracking-[0.2em] text-[#9A7B5C] font-medium">
                    Capability
                  </p>
                  <h2 className="font-display font-light text-3xl sm:text-4xl text-[#111010]">
                    {service.title}
                  </h2>
                  <p className="text-[15px] text-[#5A544E] leading-relaxed">{service.summary}</p>
                  <ul className="space-y-2.5 pt-3 border-t border-[#E6E1D9]">
                    {service.deliverables.map((del) => (
                      <li key={del} className="flex items-start gap-2.5 text-sm text-[#3A3632]">
                        <Check
                          className="h-4 w-4 text-[#9A7B5C] shrink-0 mt-0.5"
                          strokeWidth={1.75}
                        />
                        <span>{del}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </Reveal>
            );
          })}

          <Reveal>
            <div className="bg-[#111010] text-white rounded-[10px] p-8 sm:p-14 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
              <div className="space-y-2">
                <h3 className="font-display font-light text-2xl sm:text-4xl">
                  Planning something custom?
                </h3>
                <p className="text-sm text-white/65 max-w-lg">
                  Share your product, target cities, and launch mood — we will put together
                  a tailored visual direction and shortlist.
                </p>
              </div>
              <Link
                href="/contact"
                className="group w-full sm:w-auto h-12 px-7 inline-flex items-center justify-center gap-2 bg-white text-[#111010] text-sm font-semibold rounded-full hover:bg-[#FAF8F5] transition-all shrink-0"
              >
                Start a campaign
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
