import Link from "next/link";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { DrawRule, Reveal, StaggerGroup, StaggerItem } from "@/components/site/MotionPrimitives";
import type { SiteContentConfig } from "@/content/site";

export function SiteFooter({ contact }: { contact: SiteContentConfig["contact"] }) {
  return (
    <footer className="bg-[#0E0C0B] text-[#F7F3EC] border-t border-[#2C241E]">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 py-12 sm:py-16 lg:py-20 pb-[calc(3rem+env(safe-area-inset-bottom,0px))]">
        <StaggerGroup
          stagger={0.07}
          className="grid grid-cols-2 md:grid-cols-12 gap-8 sm:gap-10 lg:gap-12 pb-10 sm:pb-14"
        >
          <StaggerItem className="col-span-2 md:col-span-5 space-y-4 sm:space-y-5">
            <BrandLogo variant="monochrome" theme="dark" size="md" href="/" />
            <p className="text-sm text-[#A99D91] max-w-sm leading-relaxed">
              Creator casting, verified store-visit campaigns, proof audits, and clean INR
              settlement across India.
            </p>
            <div className="text-xs font-mono text-[#C7BBB0] space-y-1 pt-2">
              <div>
                <a href={`mailto:${contact.email}`} className="hover:text-[#F7F3EC] transition-colors">
                  {contact.email}
                </a>
              </div>
              <div>{contact.phone}</div>
            </div>
          </StaggerItem>

          <StaggerItem className="md:col-span-2 space-y-3">
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#8E8276]">
              Agency
            </p>
            <ul className="space-y-2.5 text-sm text-[#C7BBB0]">
              <li>
                <Link href="/work" className="hover:text-[#F7F3EC] transition-colors">
                  Selected Work
                </Link>
              </li>
              <li>
                <Link href="/services" className="hover:text-[#F7F3EC] transition-colors">
                  Services
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-[#F7F3EC] transition-colors">
                  About
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-[#F7F3EC] transition-colors">
                  Start a Campaign
                </Link>
              </li>
            </ul>
          </StaggerItem>

          <StaggerItem className="md:col-span-2 space-y-3">
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#8E8276]">
              Creators
            </p>
            <ul className="space-y-2.5 text-sm text-[#C7BBB0]">
              <li>
                <Link href="/creators" className="hover:text-[#F7F3EC] transition-colors">
                  Join the Roster
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-[#F7F3EC] transition-colors">
                  Creator Portal Login
                </Link>
              </li>
            </ul>
          </StaggerItem>

          <StaggerItem className="col-span-2 md:col-span-3 space-y-3">
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#8E8276]">
              Offices
            </p>
            <div className="space-y-4 text-xs text-[#A99D91] leading-relaxed">
              {contact.offices.map((office) => (
                <div key={office.city}>
                  <div className="text-[#F7F3EC] font-medium">{office.city}</div>
                  <div>{office.address}</div>
                </div>
              ))}
            </div>
          </StaggerItem>
        </StaggerGroup>

        <DrawRule colorClass="bg-[#2C241E]" />

        <Reveal
          direction="none"
          delay={0.12}
          className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#8E8276]"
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
