import type { Metadata } from "next";
import { SITE_ORIGIN } from "@/lib/i18n";
import { MARKET_HUB_COPY, MarketHubView } from "@/components/MarketHubView";

export const metadata: Metadata = {
  title: MARKET_HUB_COPY.en.title,
  description: MARKET_HUB_COPY.en.sub,
  alternates: {
    canonical: `${SITE_ORIGIN}/market/`,
    languages: {
      "x-default": `${SITE_ORIGIN}/en/market/`,
      "zh-Hans": `${SITE_ORIGIN}/zh/market/`,
      en: `${SITE_ORIGIN}/en/market/`,
      ko: `${SITE_ORIGIN}/ko/market/`,
      hi: `${SITE_ORIGIN}/hi/market/`,
    },
  },
};

export default function RootMarketPage() {
  return <MarketHubView lang="en" canonicalUrl={`${SITE_ORIGIN}/market/`} />;
}
