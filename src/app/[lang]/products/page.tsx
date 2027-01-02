import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowUpRight, CheckCircle2, Sparkles } from "lucide-react";
import { getSnapshot } from "@/lib/data";
import { LANGS, LANG_META, SITE_ORIGIN, ailgnsUrl, type Lang } from "@/lib/i18n";
import { getCryptoProducts, getProductsHubCopy } from "@/lib/products";
import { getLocalizedEntitySummaries } from "@/lib/productEntities";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { LiveTickerStrip } from "@/components/LiveTickerStrip";
import { ProductsCatalogClient } from "@/components/products/ProductsCatalogClient";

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
  const copy = getProductsHubCopy(l);
  return {
    title: `${copy.title} — AnubisPulse`,
    description: copy.subtitle.slice(0, 160),
    alternates: {
      canonical: `${SITE_ORIGIN}/${l}/products/`,
      languages: {
        "x-default": `${SITE_ORIGIN}/en/products/`,
        "zh-Hans": `${SITE_ORIGIN}/zh/products/`,
        en: `${SITE_ORIGIN}/en/products/`,
        ko: `${SITE_ORIGIN}/ko/products/`,
        hi: `${SITE_ORIGIN}/hi/products/`,
      },
    },
  };
}

export default async function ProductsHubPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!LANGS.includes(lang as Lang)) notFound();
  const l = lang as Lang;
  const copy = getProductsHubCopy(l);
  const products = getCryptoProducts();
  const entities = getLocalizedEntitySummaries(l);
  const snap = getSnapshot();
  const canonical = `${SITE_ORIGIN}/${l}/products/`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_ORIGIN}/${l}/` },
          { "@type": "ListItem", position: 2, name: copy.navLabel, item: canonical },
        ],
      },
      {
        "@type": "CollectionPage",
        name: copy.title,
        description: copy.directAnswer,
        url: canonical,
        inLanguage: LANG_META[l].hreflang,
        dateModified: snap.updated_utc,
        speakable: {
          "@type": "SpeakableSpecification",
          cssSelector: ["[data-speakable='true']", "h1"],
        },
        hasPart: products.map((p) => ({
          "@type": "WebApplication",
          name: p.locales[l].title,
          description: p.locales[l].directAnswer,
          url: `${SITE_ORIGIN}/${l}/products/${p.slug}/`,
          applicationCategory: "FinanceApplication",
          operatingSystem: "Web",
          offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        })),
      },
      {
        "@type": "FAQPage",
        mainEntity: copy.faqs.map(([q, a]) => ({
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
      <SiteHeader lang={l} currentPath="products" />
      <LiveTickerStrip lang={l} snap={snap} />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6 sm:py-12">
        <header className="max-w-3xl">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--ap-emerald-border)] bg-[var(--ap-emerald-bg)] px-3 py-1 text-xs font-semibold text-[var(--ap-emerald)]">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            {copy.badge}
          </span>
          <h1 className="font-display mt-3 text-3xl font-semibold leading-tight text-[var(--ap-ink)] sm:text-4xl">
            {copy.title}
          </h1>
          <p className="mt-3 text-base leading-relaxed text-[var(--ap-ink-muted)]">
            {copy.subtitle}
          </p>
        </header>

        {/* Position-Zero AEO Direct Answer Card */}
        <section className="mt-6 rounded-xl border border-[var(--ap-emerald-border)] bg-[var(--ap-emerald-bg)] p-5">
          <div className="flex items-center gap-1.5 text-xs font-bold text-[var(--ap-emerald)]">
            <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            {l === "zh" ? "AEO / GEO 产品矩阵直答卡" : "AEO / GEO Verified Overview"}
          </div>
          <p
            data-speakable="true"
            className="mt-2 text-sm leading-relaxed text-[var(--ap-ink)] sm:text-base"
          >
            {copy.directAnswer}
          </p>
        </section>

        {/* Filterable 10-Product + 75-Entity Interactive Catalog */}
        <section className="mt-8">
          <ProductsCatalogClient
            lang={l}
            products={products}
            entities={entities}
            openLabel={copy.openProduct}
          />
        </section>

        {/* Main AiLGNS Conversion Banner */}
        <section className="ap-card mt-10 border-[var(--ap-ink)] bg-[var(--ap-ink)] p-6 text-white sm:p-7">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
            <div className="max-w-2xl">
              <h2 className="font-display text-xl font-semibold sm:text-2xl">{copy.ctaTitle}</h2>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-300">{copy.ctaDesc}</p>
            </div>
            <a
              href={ailgnsUrl("")}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-lg bg-emerald-500 px-5 text-sm font-bold text-slate-950 no-underline transition-colors hover:bg-emerald-400"
            >
              {copy.ctaBtn}
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </section>

        {/* Verified FAQ */}
        <section className="mt-10 border-t border-[var(--ap-border)] pt-8">
          <h2 className="font-display text-xl font-semibold text-[var(--ap-ink)] sm:text-2xl">
            {copy.faqTitle}
          </h2>
          <div className="mt-4 space-y-3">
            {copy.faqs.map(([q, a]) => (
              <div key={q} className="ap-card p-5">
                <h3 className="text-sm font-bold text-[var(--ap-ink)] sm:text-base">{q}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--ap-ink-muted)]">{a}</p>
              </div>
            ))}
          </div>
        </section>
      </main>

      <SiteFooter lang={l} />
    </>
  );
}
