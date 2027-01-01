import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LANGS, SITE_ORIGIN, type Lang } from "@/lib/i18n";
import { MARKET_HUB_COPY, MarketHubView } from "@/components/MarketHubView";

export function generateStaticParams() {
  return LANGS.map((lang) => ({ lang }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  if (!LANGS.includes(lang as Lang)) return {};
  const l = lang as Lang;
  const copy = MARKET_HUB_COPY[l];
  return {
    title: copy.title,
    description: copy.sub,
    alternates: {
      canonical: `${SITE_ORIGIN}/${l}/market/`,
      languages: {
        "x-default": `${SITE_ORIGIN}/en/market/`,
        "zh-Hans": `${SITE_ORIGIN}/zh/market/`,
        en: `${SITE_ORIGIN}/en/market/`,
        ko: `${SITE_ORIGIN}/ko/market/`,
        hi: `${SITE_ORIGIN}/hi/market/`,
      },
    },
  };
}

export default async function LocalizedMarketPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!LANGS.includes(lang as Lang)) notFound();
  const l = lang as Lang;
  return <MarketHubView lang={l} canonicalUrl={`${SITE_ORIGIN}/${l}/market/`} />;
}
