import type { Metadata, Viewport } from "next";
import { Providers } from "@/components/providers";
import { getSiteUrl } from "@/lib/env";
import "./globals.css";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#111010",
};

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: {
    default: "Fosters Media — Influencer Visit Campaigns & Instagram Stories",
    template: "%s | Fosters Media",
  },
  description:
    "Influencers visit your cafes, stores, salons, and events — shooting authentic photos, Stories, and Reels posted directly to Instagram.",
  openGraph: {
    title: "Fosters Media — Influencer Visit Campaigns & Instagram Stories",
    description:
      "Real local creators visiting your space, taking candid photos & Stories, and sharing them on Instagram.",
    type: "website",
    locale: "en_IN",
    siteName: "Fosters Media",
  },
  twitter: {
    card: "summary_large_image",
    title: "Fosters Media — Influencer Visit Campaigns & Instagram Stories",
    description:
      "Local influencers visiting real cafes, stores, and events to share photos, Stories, and Reels on Instagram.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link
          rel="preload"
          href="/fonts/outfit-latin.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
        <link
          rel="preload"
          href="/fonts/manrope-latin.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
      </head>
      <body className="min-h-[100dvh] bg-[#FAF8F5] text-[#111010] font-sans antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
