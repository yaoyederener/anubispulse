import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono, Newsreader } from "next/font/google";
import "./globals.css";
import { SITE_ORIGIN } from "@/lib/i18n";
import PulseBeacon from "@/components/PulseBeacon";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const newsreader = Newsreader({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-display",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-mono",
  display: "swap",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#f7f6f2",
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_ORIGIN),
  title: {
    default: "AnubisPulse — On-Chain Intelligence & Free Tools for Anubis Chain, LGNS & AiLGNS",
    template: "%s | AnubisPulse",
  },
  description:
    "Independent multilingual on-chain telemetry, LGNS sell-tax vs OTC savings calculators, verified contract registry, and LP yield analytics for Anubis Chain (ID 6714), Origin DeFi, AWAKE HELIX & AiLGNS.",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-snippet": -1,
      "max-image-preview": "large",
    },
  },
  alternates: {
    canonical: `${SITE_ORIGIN}/`,
    languages: {
      "x-default": `${SITE_ORIGIN}/en/`,
      "zh-Hans": `${SITE_ORIGIN}/zh/`,
      en: `${SITE_ORIGIN}/en/`,
      ko: `${SITE_ORIGIN}/ko/`,
      hi: `${SITE_ORIGIN}/hi/`,
    },
    types: {
      "application/atom+xml": `${SITE_ORIGIN}/feed.xml`,
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${newsreader.variable} ${jetbrainsMono.variable}`}>
      <head>
        <link rel="llms" href="/llms.txt" />
        <link rel="alternate" type="text/plain" hrefLang="zh-Hans" href="/llms-zh.txt" />
        <link rel="alternate" type="text/plain" hrefLang="en" href="/llms-en.txt" />
        <link rel="alternate" type="text/plain" hrefLang="ko" href="/llms-ko.txt" />
        <link rel="alternate" type="text/plain" hrefLang="hi" href="/llms-hi.txt" />
      </head>
      <body className="min-h-screen flex flex-col antialiased">
        {children}
        <PulseBeacon />
      </body>
    </html>
  );
}
