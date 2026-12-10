import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getArticles, getSnapshot } from "@/lib/data";
import { LANGS, SITE_ORIGIN, UI, type Lang } from "@/lib/i18n";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { LiveTickerStrip } from "@/components/LiveTickerStrip";
import { IntelDirectory } from "@/components/IntelDirectory";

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
    title: `${t.intelHeading} — AnubisPulse`,
    description: t.intelSub,
    alternates: {
      canonical: `${SITE_ORIGIN}/${l}/intel/`,
      languages: {
        "x-default": `${SITE_ORIGIN}/en/intel/`,
        "zh-Hans": `${SITE_ORIGIN}/zh/intel/`,
        en: `${SITE_ORIGIN}/en/intel/`,
        ko: `${SITE_ORIGIN}/ko/intel/`,
        hi: `${SITE_ORIGIN}/hi/intel/`,
      },
    },
  };
}

export default async function IntelIndexPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!LANGS.includes(lang as Lang)) notFound();
  const l = lang as Lang;
  const t = UI[l];
  const snap = getSnapshot();
  const articles = getArticles();

  return (
    <>
      <SiteHeader lang={l} currentPath="intel" />
      <LiveTickerStrip lang={l} snap={snap} />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6 sm:py-12">
        <div className="mb-8 max-w-3xl">
          <h1 className="font-display text-3xl font-semibold text-[var(--ap-ink)] sm:text-4xl">
            {t.intelHeading}
          </h1>
          <p className="mt-2.5 text-base text-[var(--ap-ink-muted)]">{t.intelSub}</p>
        </div>
        <IntelDirectory lang={l} articles={articles} />
      </main>
      <SiteFooter lang={l} />
    </>
  );
}
