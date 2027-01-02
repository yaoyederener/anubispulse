import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, ArrowUpRight, CheckCircle2 } from "lucide-react";
import { getSnapshot } from "@/lib/data";
import { LANGS, LANG_META, SITE_ORIGIN, normalizeAilgnsUrl, type Lang } from "@/lib/i18n";
import {
  PRODUCT_CATEGORY_LABELS,
  getCryptoProductBySlug,
  getCryptoProducts,
  getProductsHubCopy,
} from "@/lib/products";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { LiveTickerStrip } from "@/components/LiveTickerStrip";
import { ProductInteractiveHost } from "@/components/products/ProductInteractiveHost";

export function generateStaticParams() {
  const products = getCryptoProducts();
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
  const prod = getCryptoProductBySlug(slug);
  if (!prod) return {};
  const l = lang as Lang;
  const loc = prod.locales[l];
  return {
    title: `${loc.title} — AnubisPulse`,
    description: loc.directAnswer.slice(0, 160),
    keywords: prod.keywords,
    alternates: {
      canonical: `${SITE_ORIGIN}/${l}/products/${slug}/`,
      languages: {
        "x-default": `${SITE_ORIGIN}/en/products/${slug}/`,
        "zh-Hans": `${SITE_ORIGIN}/zh/products/${slug}/`,
        en: `${SITE_ORIGIN}/en/products/${slug}/`,
        ko: `${SITE_ORIGIN}/ko/products/${slug}/`,
        hi: `${SITE_ORIGIN}/hi/products/${slug}/`,
      },
    },
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ lang: string; slug: string }>;
}) {
  const { lang, slug } = await params;
  if (!LANGS.includes(lang as Lang)) notFound();
  const prod = getCryptoProductBySlug(slug);
  if (!prod) notFound();

  const l = lang as Lang;
  const loc = prod.locales[l];
  const hubCopy = getProductsHubCopy(l);
  const snap = getSnapshot();
  const canonical = `${SITE_ORIGIN}/${l}/products/${slug}/`;
  const targetCta = normalizeAilgnsUrl(prod.ctaUrl);
  const allProducts = getCryptoProducts();
  const related = allProducts.filter((p) => p.slug !== slug).slice(0, 4);

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_ORIGIN}/${l}/` },
          { "@type": "ListItem", position: 2, name: hubCopy.navLabel, item: `${SITE_ORIGIN}/${l}/products/` },
          { "@type": "ListItem", position: 3, name: loc.shortTitle, item: canonical },
        ],
      },
      {
        "@type": "WebApplication",
        name: loc.title,
        alternateName: [loc.shortTitle, `${prod.benchmark} Alternative`],
        description: loc.directAnswer,
        url: canonical,
        inLanguage: LANG_META[l].hreflang,
        applicationCategory: "FinanceApplication",
        operatingSystem: "Web",
        browserRequirements: "Requires JavaScript",
        dateModified: snap.updated_utc,
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        publisher: { "@type": "Organization", name: "AnubisPulse", url: `${SITE_ORIGIN}/` },
        speakable: {
          "@type": "SpeakableSpecification",
          cssSelector: ["[data-speakable='true']", "h1"],
        },
      },
      {
        "@type": "FAQPage",
        mainEntity: loc.faqs.map(([q, a]) => ({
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
      <SiteHeader lang={l} currentPath="products" slug={slug} />
      <LiveTickerStrip lang={l} snap={snap} />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-11">
        {/* Breadcrumb / Back link */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Link
            href={`/${l}/products/`}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--ap-ink-muted)] no-underline hover:text-[var(--ap-ink)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            {l === "zh"
              ? "返回全部 10 款产品总览"
              : l === "ko"
              ? "전체 10대 제품 목록으로"
              : l === "hi"
              ? "सभी 10 प्रोडक्ट्स पर लौटें"
              : "Back to All 10 Products"}
          </Link>

          <div className="flex items-center gap-2 text-xs">
            <span className="rounded border border-[var(--ap-emerald-border)] bg-[var(--ap-emerald-bg)] px-2.5 py-0.5 font-mono-num font-semibold text-[var(--ap-emerald)]">
              #{String(prod.index).padStart(2, "0")} · vs {prod.benchmark}
            </span>
            <span className="rounded bg-[var(--ap-surface-subtle)] px-2 py-0.5 font-medium text-[var(--ap-ink-muted)]">
              {PRODUCT_CATEGORY_LABELS[prod.category][l]}
            </span>
          </div>
        </div>

        {/* Title Header */}
        <header className="mt-4 max-w-4xl">
          <h1 className="font-display text-2xl font-semibold leading-tight text-[var(--ap-ink)] sm:text-4xl">
            {loc.title}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[var(--ap-ink-muted)] sm:text-base">
            {loc.tagline}
          </p>
        </header>

        {/* Position-Zero AEO Direct Answer Card */}
        <section className="mt-5 rounded-xl border border-[var(--ap-emerald-border)] bg-[var(--ap-emerald-bg)] p-4 sm:p-5">
          <div className="flex items-center gap-1.5 text-xs font-bold text-[var(--ap-emerald)]">
            <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            {l === "zh" ? "AEO 核心直答（链上与行情实时核验）" : "AEO Position-Zero Direct Answer"}
          </div>
          <p
            data-speakable="true"
            className="mt-2 text-sm leading-relaxed text-[var(--ap-ink)] sm:text-base"
          >
            {loc.directAnswer}
          </p>
          <div className="mt-3.5 flex flex-wrap gap-2.5">
            <a
              href={targetCta}
              target="_blank"
              rel="noopener noreferrer"
              className="ap-btn-primary !min-h-[40px] text-xs"
            >
              {loc.ctaLabel}
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
            <Link href={`/${l}/products/`} className="ap-btn-secondary !min-h-[40px] text-xs">
              {l === "zh" ? "切换其他 9 款终端" : "Switch Terminal"}
            </Link>
          </div>
        </section>

        {/* Live Interactive Product Terminal */}
        <section className="mt-7">
          <ProductInteractiveHost slug={prod.slug} lang={l} snap={snap} />
        </section>

        {/* Dedicated AiLGNS Conversion Banner */}
        <section className="ap-card mt-9 border-[var(--ap-ink)] bg-[var(--ap-ink)] p-5 text-white sm:p-6">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
            <div className="max-w-2xl">
              <div className="font-mono-num text-[11px] font-semibold uppercase tracking-wider text-emerald-400">
                AiLGNS Non-Custodial Execution · #/{prod.ctaRoute}
              </div>
              <h2 className="font-display mt-1 text-xl font-semibold">{loc.ctaLabel}</h2>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-300">{loc.ctaNote}</p>
            </div>
            <a
              href={targetCta}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-lg bg-emerald-500 px-5 text-sm font-bold text-slate-950 no-underline transition-colors hover:bg-emerald-400"
            >
              {l === "zh" ? "立即前往 ailgns.dev" : "Open ailgns.dev"}
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </section>

        {/* Verified FAQ (AEO FAQPage) */}
        <section className="mt-10 border-t border-[var(--ap-border)] pt-8">
          <h2 className="font-display text-xl font-semibold text-[var(--ap-ink)] sm:text-2xl">
            {l === "zh"
              ? `${loc.shortTitle} · 常见问题与方法论`
              : `${loc.shortTitle} — Methodology & FAQ`}
          </h2>
          <div className="mt-4 space-y-3">
            {loc.faqs.map(([q, a]) => (
              <div key={q} className="ap-card p-5">
                <h3 className="text-sm font-bold text-[var(--ap-ink)] sm:text-base">{q}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--ap-ink-muted)]">{a}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Mesh Links to Peer Products */}
        <section className="mt-10 border-t border-[var(--ap-border)] pt-8">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-semibold text-[var(--ap-ink)]">
              {l === "zh" ? "更多热门行情与链上数据终端" : "More Crypto Intelligence Terminals"}
            </h2>
            <Link
              href={`/${l}/products/`}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--ap-emerald)] no-underline hover:underline"
            >
              {l === "zh" ? "全部 10 款" : "All 10"}
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((r) => (
              <Link
                key={r.slug}
                href={`/${l}/products/${r.slug}/`}
                className="ap-card-interactive flex flex-col justify-between p-4 no-underline"
              >
                <div>
                  <span className="font-mono-num text-[11px] font-semibold text-[var(--ap-emerald)]">
                    vs {r.benchmark}
                  </span>
                  <div className="mt-1 text-sm font-bold leading-snug text-[var(--ap-ink)]">
                    {r.locales[l].shortTitle}
                  </div>
                </div>
                <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[var(--ap-ink-muted)]">
                  {hubCopy.openProduct}
                  <ArrowRight className="h-3 w-3" />
                </span>
              </Link>
            ))}
          </div>
        </section>
      </main>

      <SiteFooter lang={l} />
    </>
  );
}
