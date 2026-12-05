import Link from "next/link";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { DrawRule, Reveal, StaggerGroup, StaggerItem } from "@/components/site/MotionPrimitives";
import type { SiteContentConfig } from "@/content/site";

export function SiteFooter({ contact }: { contact: SiteContentConfig["contact"] }) {
  return (
    <footer className="paper-grain bg-[#0E0C0B] text-[#F7F3EC] border-t border-[#2A221C] overflow-hidden">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 pt-14 sm:pt-20 pb-[calc(2.5rem+env(safe-area-inset-bottom,0px))]">
        <StaggerGroup
          stagger={0.07}
          className="grid grid-cols-2 md:grid-cols-12 gap-8 sm:gap-10 lg:gap-12 pb-12 sm:pb-16"
        >
          <StaggerItem className="col-span-2 md:col-span-5 space-y-5">
            <BrandLogo variant="image" theme="dark" size="lg" showTagline href="/" />
            <p className="text-sm text-[#A99D91] max-w-sm leading-relaxed">
              Creator casting, verified store-visit campaigns, proof audits, and clean INR
              settlement across India.
            </p>
            <div className="text-xs font-mono text-[#D6CBC0] space-y-1.5 pt-1">
              <div>
                <a
                  href={`mailto:${contact.email}`}
                  className="hover:text-[#FFFFFF] underline decoration-[#533829] underline-offset-4 transition-colors"
                >
                  {contact.email}
                </a>
              </div>
              <div className="text-[#A99D91]">{contact.phone}</div>
            </div>
          </StaggerItem>

          <StaggerItem className="md:col-span-2 space-y-3.5">
            <p className="text-[11px] uppercase tracking-[0.18em] text-[#8E8276]">Agency</p>
            <ul className="space-y-2.5 text-sm text-[#C7BBB0]">
              <li>
                <Link href="/work" className="hover:text-[#FFFFFF] transition-colors">
                  Selected Work
                </Link>
              </li>
              <li>
                <Link href="/services" className="hover:text-[#FFFFFF] transition-colors">
                  Services
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-[#FFFFFF] transition-colors">
                  About
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-[#FFFFFF] transition-colors">
                  Start a Campaign
                </Link>
              </li>
            </ul>
          </StaggerItem>

          <StaggerItem className="md:col-span-2 space-y-3.5">
            <p className="text-[11px] uppercase tracking-[0.18em] text-[#8E8276]">Creators</p>
            <ul className="space-y-2.5 text-sm text-[#C7BBB0]">
              <li>
                <Link href="/creators" className="hover:text-[#FFFFFF] transition-colors">
                  Join the Roster
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-[#FFFFFF] transition-colors">
                  Creator Portal Login
                </Link>
              </li>
            </ul>
          </StaggerItem>

          <StaggerItem className="col-span-2 md:col-span-3 space-y-3.5">
            <p className="text-[11px] uppercase tracking-[0.18em] text-[#8E8276]">Studios</p>
            <div className="space-y-4 text-xs text-[#A99D91] leading-relaxed">
              {contact.offices.map((office) => (
                <div key={office.city}>
                  <div className="text-[#F7F3EC] font-medium">{office.city}</div>
                  <div className="mt-0.5">{office.address}</div>
                </div>
              ))}
            </div>
          </StaggerItem>
        </StaggerGroup>

        {/* Monumental editorial footer masthead */}
        <Reveal direction="up" distance={20} className="pt-4 pb-8 sm:pb-10 select-none">
          <div className="font-display font-semibold text-[clamp(2.8rem,11.5vw,9.8rem)] leading-[0.86] tracking-[-0.055em] text-[#F7F3EC]/[0.07] text-center whitespace-nowrap">
            fosters media
          </div>
        </Reveal>

        <DrawRule colorClass="bg-[#2A221C]" />

        <Reveal
          direction="none"
          delay={0.1}
          className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#8E8276]"
        >
          <p>© {new Date().getFullYear()} Fosters Media Pvt. Ltd. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <Link href="/privacy" className="hover:text-[#F7F3EC] transition-colors">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-[#F7F3EC] transition-colors">
              Terms of Engagement
            </Link>
          </div>
        </Reveal>
      </div>
    </footer>
  );
}
