import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How Fosters Media collects, protects, and encrypts brand and creator data.",
};

export default function PrivacyPage() {
  return (
    <div className="bg-[#FAF8F5] pt-28 pb-16 lg:pt-32 lg:pb-24 px-4">
      <div className="mx-auto max-w-3xl bg-[#FFFFFF] border border-[#E6E1D9] p-7 sm:p-12 rounded-[8px] space-y-6">
        <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#9A7B5C]">
          Legal · Last updated December 2026
        </p>
        <h1 className="font-display text-3xl sm:text-4xl tracking-[-0.03em] text-[#0E0C0B]">
          Privacy Policy
        </h1>
        <div className="space-y-5 text-sm text-[#38302A] leading-relaxed">
          <p>
            Fosters Media Pvt. Ltd. (&ldquo;Fosters Media&rdquo;) respects the privacy of brand
            representatives, independent creators, and visitors interacting with our website
            and campaign operations platform, in alignment with India&apos;s Digital Personal
            Data Protection Act, 2023.
          </p>
          <h2 className="font-display text-xl text-[#0E0C0B] pt-2">1. Data We Collect</h2>
          <p>
            We collect business enquiry details submitted through our Contact page, creator
            roster application profiles, campaign proof assets uploaded to our private
            storage buckets, and encrypted INR payout details (bank account number, IFSC,
            UPI ID, and PAN) solely for statutory TDS compliance and creator settlement.
          </p>
          <h2 className="font-display text-xl text-[#0E0C0B] pt-2">2. Encryption &amp; Access Controls</h2>
          <p>
            Sensitive financial identifiers (bank account numbers and PAN) and creator
            campaign access PINs are encrypted at rest using AES-256-GCM (with PIN hashes
            verified via per-assignment salted scrypt). Creators can access only their own
            PIN-unlocked active campaigns, visits, proof uploads, and payment records.
          </p>
          <h2 className="font-display text-xl text-[#0E0C0B] pt-2">3. Retention &amp; Contact</h2>
          <p>
            Proof records and settlement ledgers are retained for statutory accounting
            periods under Indian tax law. To request access, correction, or deletion of
            non-statutory personal data, write to{" "}
            <a href="mailto:briefs@fostersmedia.in" className="underline">
              briefs@fostersmedia.in
            </a>
            .
          </p>
        </div>
      </div>
    </div>
  );
}
