import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms of Engagement",
  description: "Terms governing brand campaigns, creator visits, proof audits, and INR settlements.",
};

export default function TermsPage() {
  return (
    <div className="bg-[#F7F3EC] py-16 lg:py-24">
      <div className="mx-auto max-w-3xl px-5 sm:px-8 bg-[#FFFFFF] border border-[#DFD7CA] p-8 sm:p-12 rounded-[2px] space-y-6">
        <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#8A5A3C]">
          Legal · Last updated December 2026
        </p>
        <h1 className="font-display text-3xl sm:text-4xl tracking-[-0.03em] text-[#0E0C0B]">
          Terms of Engagement
        </h1>
        <div className="space-y-5 text-sm text-[#38302A] leading-relaxed">
          <h2 className="font-display text-xl text-[#0E0C0B] pt-2">1. Creator Portal Accounts</h2>
          <p>
            Access to the Fosters Media Creator Portal is invitation-only. Accounts are
            provisioned by Fosters Media producers and may not be shared or transferred.
          </p>
          <h2 className="font-display text-xl text-[#0E0C0B] pt-2">2. Visit Proofs &amp; Verification</h2>
          <p>
            Each scheduled campaign visit requires a minimum of three valid proof assets
            (photographs, live story screenshots, or video clips) alongside an accurate
            description of what was kept live in the creator&apos;s story. Proofs are audited
            by Fosters Media producers prior to settlement approval.
          </p>
          <h2 className="font-display text-xl text-[#0E0C0B] pt-2">3. INR Settlements</h2>
          <p>
            Agreed campaign fees are settled in Indian Rupees (INR) via UPI or bank transfer
            subject to approval of scheduled deliverables and applicable statutory tax
            deductions (TDS). Reference numbers and downloadable PDF statements are provided
            inside the Creator Portal once marked paid.
          </p>
          <h2 className="font-display text-xl text-[#0E0C0B] pt-2">4. Governing Law</h2>
          <p>
            These terms are governed by the laws of India, with exclusive jurisdiction in
            the courts of Mumbai, Maharashtra.
          </p>
        </div>
      </div>
    </div>
  );
}
