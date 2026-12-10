import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { HomeView } from "@/components/HomeView";
import { LANGS, SITE_ORIGIN, UI, type Lang } from "@/lib/i18n";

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
    title: `${t.heroTitle} | AnubisPulse`,
    description: t.heroSubtitle,
    alternates: {
      canonical: `${SITE_ORIGIN}/${l}/`,
      languages: {
        "x-default": `${SITE_ORIGIN}/en/`,
        "zh-Hans": `${SITE_ORIGIN}/zh/`,
        en: `${SITE_ORIGIN}/en/`,
        ko: `${SITE_ORIGIN}/ko/`,
        hi: `${SITE_ORIGIN}/hi/`,
      },
    },
  };
}

export default async function LocalizedHomePage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!LANGS.includes(lang as Lang)) notFound();
  return <HomeView lang={lang as Lang} />;
}
