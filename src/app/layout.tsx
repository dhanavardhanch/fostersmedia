import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Plus_Jakarta_Sans } from "next/font/google";
import { Providers } from "@/components/providers";
import { getSiteUrl } from "@/lib/env";
import "./globals.css";

const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  variable: "--font-bricolage",
  display: "swap",
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-jakarta",
  display: "swap",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#0E0C0B",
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
    <html lang="en" className={`${bricolage.variable} ${plusJakarta.variable}`}>
      <body className="min-h-[100dvh] bg-[#F7F3EC] text-[#0E0C0B] font-sans antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
