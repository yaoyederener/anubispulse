import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getSnapshot } from "@/lib/data";
import { LANGS, SITE_ORIGIN, UI, type Lang } from "@/lib/i18n";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { LiveTickerStrip } from "@/components/LiveTickerStrip";
import { ToolsWorkbench } from "@/components/ToolsWorkbench";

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
  const t = UI[l];
  return {
    title: `${t.toolsHeading} — AnubisPulse`,
    description: t.toolsSub,
    alternates: {
      canonical: `${SITE_ORIGIN}/${l}/tools/`,
      languages: {
        "x-default": `${SITE_ORIGIN}/en/tools/`,
        "zh-Hans": `${SITE_ORIGIN}/zh/tools/`,
        en: `${SITE_ORIGIN}/en/tools/`,
        ko: `${SITE_ORIGIN}/ko/tools/`,
        hi: `${SITE_ORIGIN}/hi/tools/`,
      },
    },
  };
}

export default async function ToolsPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!LANGS.includes(lang as Lang)) notFound();
  const l = lang as Lang;
  const t = UI[l];
  const snap = getSnapshot();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: `AnubisPulse ${t.toolsHeading}`,
    applicationCategory: "FinanceApplication",
    operatingSystem: "Web",
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    url: `${SITE_ORIGIN}/${l}/tools/`,
    description: t.toolsSub,
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <SiteHeader lang={l} currentPath="tools" />
      <LiveTickerStrip lang={l} snap={snap} />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6 sm:py-12">
        <div className="mb-8 max-w-3xl">
          <h1 className="font-display text-3xl font-semibold text-[var(--ap-ink)] sm:text-4xl">
            {t.toolsHeading}
          </h1>
          <p className="mt-2.5 text-base text-[var(--ap-ink-muted)]">{t.toolsSub}</p>
        </div>
        <ToolsWorkbench lang={l} snap={snap} />
      </main>
      <SiteFooter lang={l} />
    </>
  );
}
