import type { Metadata, Viewport } from "next";
import { Schibsted_Grotesk, Instrument_Serif } from "next/font/google";
import { Providers } from "@/components/providers";
import { getSiteUrl } from "@/lib/env";
import "./globals.css";

const schibsted = Schibsted_Grotesk({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-schibsted",
  display: "swap",
});

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: ["400"],
  style: ["normal", "italic"],
  variable: "--font-instrument-serif",
  display: "swap",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#F7F3EC",
};

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: {
    default: "Fosters Media — Creator & Influencer Campaign Agency",
    template: "%s | Fosters Media",
  },
  description:
    "We put your product in the hands of people their audience already trusts. Verified visit campaigns, creator casting, proof audits, and INR settlement across India.",
  openGraph: {
    title: "Fosters Media — Creator & Influencer Campaign Agency",
    description:
      "We put your product in the hands of people their audience already trusts.",
    type: "website",
    locale: "en_IN",
    siteName: "Fosters Media",
  },
  twitter: {
    card: "summary_large_image",
    title: "Fosters Media — Creator & Influencer Campaign Agency",
    description:
      "Verified creator campaigns, store visits, proof audits, and transparent INR settlement.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${schibsted.variable} ${instrumentSerif.variable}`}>
      <body className="min-h-[100dvh] bg-[#F7F3EC] text-[#0E0C0B] font-sans antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
