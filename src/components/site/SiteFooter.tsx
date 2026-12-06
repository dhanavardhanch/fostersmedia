import Link from "next/link";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { DrawRule, Reveal, StaggerGroup, StaggerItem } from "@/components/site/MotionPrimitives";
import type { SiteContentConfig } from "@/content/site";

export function SiteFooter({ contact }: { contact: SiteContentConfig["contact"] }) {
  return (
    <footer className="bg-[#111010] text-white border-t border-[#24211F] overflow-hidden">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 pt-14 sm:pt-20 pb-[calc(2.5rem+env(safe-area-inset-bottom,0px))]">
        <StaggerGroup
          stagger={0.07}
          className="grid grid-cols-2 md:grid-cols-12 gap-8 sm:gap-10 lg:gap-12 pb-12 sm:pb-16"
        >
          <StaggerItem className="col-span-2 md:col-span-5 space-y-5">
            <BrandLogo variant="image" theme="dark" size="lg" showTagline href="/" />
            <p className="text-sm text-white/60 max-w-sm leading-relaxed">
              On-ground Indian influencer campaigns — real creators visiting your cafes, stores,
              and events to capture candid photos, Stories, and Reels for Instagram.
            </p>
            <div className="text-xs text-white/80 space-y-1.5 pt-1">
              <div>
                <a
                  href={`mailto:${contact.email}`}
                  className="hover:text-white underline decoration-white/25 underline-offset-4 transition-colors"
                >
                  {contact.email}
                </a>
              </div>
              <div className="text-white/55">{contact.phone}</div>
            </div>
          </StaggerItem>

          <StaggerItem className="md:col-span-2 space-y-3.5">
            <p className="text-[11px] uppercase tracking-[0.18em] text-white/40">Studio</p>
            <ul className="space-y-2.5 text-sm text-white/70">
              <li>
                <Link href="/work" className="hover:text-white transition-colors">
                  Selected Work
                </Link>
              </li>
              <li>
                <Link href="/services" className="hover:text-white transition-colors">
                  Services
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-white transition-colors">
                  About
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-white transition-colors">
                  Start a Campaign
                </Link>
              </li>
            </ul>
          </StaggerItem>

          <StaggerItem className="md:col-span-2 space-y-3.5">
            <p className="text-[11px] uppercase tracking-[0.18em] text-white/40">Creators</p>
            <ul className="space-y-2.5 text-sm text-white/70">
              <li>
                <Link href="/creators" className="hover:text-white transition-colors">
                  Join the Roster
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-white transition-colors">
                  Creator Login
                </Link>
              </li>
            </ul>
          </StaggerItem>

          <StaggerItem className="col-span-2 md:col-span-3 space-y-3.5">
            <p className="text-[11px] uppercase tracking-[0.18em] text-white/40">Studios</p>
            <div className="space-y-4 text-xs text-white/55 leading-relaxed">
              {contact.offices.map((office) => (
                <div key={office.city}>
                  <div className="text-white/90 font-medium">{office.city}</div>
                  <div className="mt-0.5">{office.address}</div>
                </div>
              ))}
            </div>
          </StaggerItem>
        </StaggerGroup>

        <Reveal direction="up" distance={16} className="pt-2 pb-8 sm:pb-10 select-none">
          <div className="font-display font-medium text-[clamp(2.8rem,12vw,10rem)] leading-[0.86] tracking-[-0.04em] text-white/[0.06] text-center whitespace-nowrap">
            fosters media
          </div>
        </Reveal>

        <DrawRule colorClass="bg-white/10" />

        <Reveal
          direction="none"
          delay={0.08}
          className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-white/45"
        >
          <p>© {new Date().getFullYear()} Fosters Media. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <Link href="/privacy" className="hover:text-white transition-colors">
              Privacy
            </Link>
            <Link href="/terms" className="hover:text-white transition-colors">
              Terms
            </Link>
          </div>
        </Reveal>
      </div>
    </footer>
  );
}
