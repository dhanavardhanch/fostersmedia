import * as React from "react";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import { ScrollProgressBar } from "@/components/site/MotionPrimitives";
import { getSiteContent } from "@/lib/data/repository";
import { getSiteUrl } from "@/lib/env";

export default async function SiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const content = await getSiteContent();
  const siteUrl = getSiteUrl();

  const orgSchema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "Fosters Media",
    url: siteUrl,
    logo: `${siteUrl}/brand/logo.png`,
    email: content.contact.email,
    telephone: content.contact.phone,
    description: content.hero.subheadline,
    address: {
      "@type": "PostalAddress",
      addressLocality: "Mumbai",
      addressRegion: "MH",
      addressCountry: "IN",
    },
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F3EF] text-[#0D0D0C]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(orgSchema) }}
      />
      <SiteHeader />
      <ScrollProgressBar />
      <main className="flex-1">{children}</main>
      <SiteFooter contact={content.contact} />
    </div>
  );
}
