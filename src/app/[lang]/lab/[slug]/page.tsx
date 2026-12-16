import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CheckCircle2 } from "lucide-react";
import { getLabProductBySlug, getLabProducts, getSnapshot } from "@/lib/data";
import { LANGS, LANG_META, SITE_ORIGIN, type Lang } from "@/lib/i18n";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { LiveTickerStrip } from "@/components/LiveTickerStrip";
import { AiCryptoLabWorkbench } from "@/components/AiCryptoLabWorkbench";

export function generateStaticParams() {
  const products = getLabProducts();
  const params: { lang: string; slug: string }[] = [];
  for (const lang of LANGS) {
    for (const p of products) {
      params.push({ lang, slug: p.slug });
    }
  }
  return params;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string; slug: string }>;
}): Promise<Metadata> {
  const { lang, slug } = await params;
  if (!LANGS.includes(lang as Lang)) return {};
  const prod = getLabProductBySlug(slug);
  if (!prod) return {};
  const l = lang as Lang;
  const loc = prod.locales[l];
  return {
    title: `${loc.title} — AnubisPulse AI Lab`,
    description: loc.summary.slice(0, 160),
    keywords: prod.keywords,
    alternates: {
      canonical: `${SITE_ORIGIN}/${l}/lab/${slug}/`,
      languages: {
        "x-default": `${SITE_ORIGIN}/en/lab/${slug}/`,
        "zh-Hans": `${SITE_ORIGIN}/zh/lab/${slug}/`,
        en: `${SITE_ORIGIN}/en/lab/${slug}/`,
        ko: `${SITE_ORIGIN}/ko/lab/${slug}/`,
        hi: `${SITE_ORIGIN}/hi/lab/${slug}/`,
      },
    },
  };
}

export default async function LabProductPage({
  params,
}: {
  params: Promise<{ lang: string; slug: string }>;
}) {
  const { lang, slug } = await params;
  if (!LANGS.includes(lang as Lang)) notFound();
  const prod = getLabProductBySlug(slug);
  if (!prod) notFound();

  const l = lang as Lang;
  const loc = prod.locales[l];
  const snap = getSnapshot();
  const canonical = `${SITE_ORIGIN}/${l}/lab/${slug}/`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "SoftwareApplication",
        name: loc.title,
        description: loc.summary,
        url: canonical,
        inLanguage: LANG_META[l].hreflang,
        applicationCategory: "FinanceApplication",
        operatingSystem: "Web",
        dateModified: snap.updated_utc,
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        publisher: { "@type": "Organization", name: "AnubisPulse", url: `${SITE_ORIGIN}/` },
      },
      {
        "@type": "FAQPage",
        mainEntity: loc.faq.map(([q, a]) => ({
          "@type": "Question",
          name: q,
          acceptedAnswer: { "@type": "Answer", text: a },
        })),
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <SiteHeader lang={l} currentPath="lab" slug={slug} />
      <LiveTickerStrip lang={l} snap={snap} />

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-10 sm:px-6 sm:py-12">
        <Link
          href={`/${l}/lab/`}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--ap-ink-muted)] no-underline hover:text-[var(--ap-ink)]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          {l === "zh" ? "返回 AI × 加密实验室" : "Back to AI × Crypto Lab"}
        </Link>

        <header className="mt-4 max-w-3xl">
          <h1 className="font-display text-3xl font-semibold leading-tight text-[var(--ap-ink)] sm:text-4xl">
            {loc.title}
          </h1>
          <section
            data-speakable="true"
            className="mt-3 rounded-xl border border-[var(--ap-border)] bg-[var(--ap-surface)] p-4 text-sm leading-relaxed text-[var(--ap-ink-muted)]"
          >
            {loc.summary}
          </section>
        </header>

        <div className="mt-7">
          <AiCryptoLabWorkbench lang={l} snap={snap} product={prod} />
        </div>

        {/* Verified AEO FAQ */}
        <section className="mt-10">
          <h2 className="font-display text-xl font-semibold text-[var(--ap-ink)]">
            {l === "zh" ? "原理、数据源与安全常见问题" : "Methodology, Data & Security FAQ"}
          </h2>
          <div className="mt-4 space-y-3">
            {loc.faq.map(([q, a]) => (
              <details
                key={q}
                open
                className="rounded-xl border border-[var(--ap-border)] bg-[var(--ap-surface)] p-4"
              >
                <summary className="flex cursor-pointer items-center gap-2 text-sm font-semibold text-[var(--ap-ink)]">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--ap-emerald)]" />
                  <span>{q}</span>
                </summary>
                <p className="mt-2.5 pl-6 text-sm leading-relaxed text-[var(--ap-ink-muted)]">
                  {a}
                </p>
              </details>
            ))}
          </div>
        </section>
      </main>

      <SiteFooter lang={l} />
    </>
  );
}
