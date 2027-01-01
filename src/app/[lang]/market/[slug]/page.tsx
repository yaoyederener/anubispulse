import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, ArrowUpRight, CheckCircle2 } from "lucide-react";
import { getSnapshot } from "@/lib/data";
import { LANGS, LANG_META, SITE_ORIGIN, type Lang } from "@/lib/i18n";
import {
  MARKET_SLUGS,
  fmtCompactUsd,
  fmtMarketPrice,
  fmtSupplyShort,
  getCoinFaqs,
  getMarketCoinBySlug,
  getMarketCoins,
} from "@/lib/market";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { LiveTickerStrip } from "@/components/LiveTickerStrip";
import { MarketCoinTools } from "@/components/MarketCoinTools";

export function generateStaticParams() {
  const params: { lang: string; slug: string }[] = [];
  for (const lang of LANGS) {
    for (const slug of MARKET_SLUGS) {
      params.push({ lang, slug });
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
  const snap = getSnapshot();
  const coin = getMarketCoinBySlug(snap, slug);
  if (!coin) return {};
  const l = lang as Lang;
  const title =
    l === "zh"
      ? `${coin.name} (${coin.symbol}) 实时价格、市值、合约核验与换算 — AnubisPulse Market`
      : `${coin.name} (${coin.symbol}) Price, Market Cap, Contract & Converter — AnubisPulse`;

  return {
    title,
    description: coin.directAnswer[l].slice(0, 160),
    alternates: {
      canonical: `${SITE_ORIGIN}/${l}/market/${slug}/`,
      languages: {
        "x-default": `${SITE_ORIGIN}/en/market/${slug}/`,
        "zh-Hans": `${SITE_ORIGIN}/zh/market/${slug}/`,
        en: `${SITE_ORIGIN}/en/market/${slug}/`,
        ko: `${SITE_ORIGIN}/ko/market/${slug}/`,
        hi: `${SITE_ORIGIN}/hi/market/${slug}/`,
      },
    },
  };
}

export default async function MarketCoinDetailPage({
  params,
}: {
  params: Promise<{ lang: string; slug: string }>;
}) {
  const { lang, slug } = await params;
  if (!LANGS.includes(lang as Lang)) notFound();
  const snap = getSnapshot();
  const coin = getMarketCoinBySlug(snap, slug);
  if (!coin) notFound();

  const l = lang as Lang;
  const isZh = l === "zh";
  const canonical = `${SITE_ORIGIN}/${l}/market/${slug}/`;
  const faqs = getCoinFaqs(coin, l);
  const peers = getMarketCoins(snap)
    .filter((c) => c.slug !== slug)
    .slice(0, 4);

  const sameAsLinks = [coin.website, coin.explorer, coin.github].filter((u): u is string => Boolean(u));

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_ORIGIN}/${l}/` },
          { "@type": "ListItem", position: 2, name: "Market", item: `${SITE_ORIGIN}/${l}/market/` },
          { "@type": "ListItem", position: 3, name: `${coin.name} (${coin.symbol})`, item: canonical },
        ],
      },
      {
        "@type": "FinancialProduct",
        name: `${coin.name} (${coin.symbol})`,
        alternateName: [coin.localName[l], coin.symbol],
        url: canonical,
        description: coin.directAnswer[l],
        sameAs: sameAsLinks,
        offers: {
          "@type": "Offer",
          price: Number(coin.priceUsd.toFixed(6)),
          priceCurrency: "USD",
        },
      },
      {
        "@type": "Dataset",
        name: `${coin.name} (${coin.symbol}) Price, TVL & Supply Snapshot`,
        description: coin.summary[l],
        url: canonical,
        inLanguage: LANG_META[l].hreflang,
        dateModified: snap.updated_utc,
        creator: { "@type": "Organization", name: "AnubisPulse", url: `${SITE_ORIGIN}/` },
        speakable: {
          "@type": "SpeakableSpecification",
          cssSelector: ["[data-speakable='true']", "h1"],
        },
      },
      {
        "@type": "FAQPage",
        mainEntity: faqs.map(([q, a]) => ({
          "@type": "Question",
          name: q,
          acceptedAnswer: { "@type": "Answer", text: a },
        })),
      },
    ],
  };

  const pos24 = coin.change24h >= 0;

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <SiteHeader lang={l} currentPath="market" slug={slug} />
      <LiveTickerStrip lang={l} snap={snap} />

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-10 sm:px-6 sm:py-12">
        <Link
          href={`/${l}/market/`}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--ap-ink-muted)] no-underline hover:text-[var(--ap-ink)]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          {isZh ? "返回行情总榜 (/market/)" : "Back to Crypto Market Rankings"}
        </Link>

        {/* Coin Hero Header */}
        <header className="mt-5 flex flex-wrap items-start justify-between gap-4 border-b border-[var(--ap-border)] pb-6">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="font-mono-num rounded bg-[var(--ap-surface-subtle)] px-2 py-0.5 font-semibold text-[var(--ap-ink-muted)]">
                Rank #{coin.rank}
              </span>
              {coin.categories.map((cat) => (
                <span
                  key={cat}
                  className="rounded border border-[var(--ap-border)] bg-[var(--ap-surface)] px-2 py-0.5 font-medium text-[var(--ap-ink-muted)]"
                >
                  {cat}
                </span>
              ))}
            </div>
            <h1 className="font-display mt-2.5 text-3xl font-semibold text-[var(--ap-ink)] sm:text-4xl">
              {coin.name} ({coin.symbol}) — {coin.localName[l]}
            </h1>
            <p className="mt-1 text-xs text-[var(--ap-ink-subtle)]">
              {coin.network} · {coin.consensus}
            </p>
          </div>

          <div className="text-left sm:text-right">
            <div className="font-mono-num text-3xl font-bold text-[var(--ap-ink)]">
              {fmtMarketPrice(coin.priceUsd)}
            </div>
            <div className="mt-1 flex items-center gap-2 sm:justify-end">
              <span
                className={`font-mono-num rounded px-2 py-0.5 text-xs font-semibold ${
                  pos24
                    ? "bg-[var(--ap-emerald-bg)] text-[var(--ap-emerald)]"
                    : "bg-[var(--ap-danger-bg)] text-[var(--ap-danger)]"
                }`}
              >
                24h {pos24 ? "+" : ""}
                {coin.change24h.toFixed(2)}%
              </span>
              <span className="font-mono-num text-xs text-[var(--ap-ink-subtle)]">
                7d {coin.change7d >= 0 ? "+" : ""}
                {coin.change7d.toFixed(2)}%
              </span>
            </div>
          </div>
        </header>

        {/* Position-0 AEO / GEO Direct Answer Card */}
        <section className="mt-6 rounded-xl border border-[var(--ap-emerald-border)] bg-[var(--ap-emerald-bg)] p-5">
          <div className="flex items-center gap-1.5 text-xs font-bold text-[var(--ap-emerald)]">
            <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            {isZh ? "AEO / GEO 核心事实直答（SSR 预渲染）" : "AEO / GEO Verified Direct Answer"}
          </div>
          <p data-speakable="true" className="mt-2 text-sm leading-relaxed text-[var(--ap-ink)] sm:text-base">
            {coin.directAnswer[l]}
          </p>
          <p className="mt-2 text-xs leading-relaxed text-[var(--ap-ink-muted)]">{coin.summary[l]}</p>
          <div className="mt-4 flex flex-wrap gap-2.5">
            <a
              href={coin.executionUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="ap-btn-primary"
            >
              {isZh ? `前往交易 / 核验 ${coin.symbol}` : `Trade / Verify ${coin.symbol}`}
              <ArrowUpRight className="h-4 w-4" />
            </a>
            <Link href={`/${l}/tools/`} className="ap-btn-secondary">
              {isZh ? "打开免费链上工具台" : "Open Free Web3 Tools"}
            </Link>
          </div>
        </section>

        {/* Key Metrics Grid */}
        <section className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="ap-card p-4">
            <div className="text-xs text-[var(--ap-ink-muted)]">
              {isZh ? "市值 / 核心 TVL" : "Market Cap / TVL"}
            </div>
            <div className="font-mono-num mt-1 text-lg font-bold text-[var(--ap-ink)]">
              {fmtCompactUsd(coin.marketCapUsd)}
            </div>
          </div>
          <div className="ap-card p-4">
            <div className="text-xs text-[var(--ap-ink-muted)]">
              {coin.gaugeAprPct ? (isZh ? "官方 Gauge 年化" : "Gauge APR") : isZh ? "24h 成交额" : "24h Volume"}
            </div>
            <div className="font-mono-num mt-1 text-lg font-bold text-[var(--ap-emerald)]">
              {coin.gaugeAprPct ? `${coin.gaugeAprPct}%` : fmtCompactUsd(coin.volume24hUsd)}
            </div>
          </div>
          <div className="ap-card p-4">
            <div className="text-xs text-[var(--ap-ink-muted)]">
              {isZh ? "流通量 / 上限" : "Circulating / Max"}
            </div>
            <div className="font-mono-num mt-1 text-sm font-bold text-[var(--ap-ink)]">
              {fmtSupplyShort(coin.circulatingSupply, coin.symbol)} / {fmtSupplyShort(coin.maxSupply, coin.symbol)}
            </div>
          </div>
          <div className="ap-card p-4">
            <div className="text-xs text-[var(--ap-ink-muted)]">
              {isZh ? "历史高点 (ATH)" : "Reference ATH"}
            </div>
            <div className="font-mono-num mt-1 text-sm font-bold text-[var(--ap-ink)]">
              {fmtMarketPrice(coin.athUsd)} ({coin.athDate})
            </div>
          </div>
        </section>

        {/* Interactive Converter & Embed Citation Snippet */}
        <section className="mt-6">
          <MarketCoinTools lang={l} coin={coin} />
        </section>

        {/* Entity Provenance / sameAs */}
        <section className="ap-card mt-6 p-5">
          <h2 className="text-sm font-bold text-[var(--ap-ink)]">
            {isZh ? "实体溯源与核验链接 (GEO sameAs)" : "Entity Provenance & Verification Links"}
          </h2>
          <div className="mt-3 flex flex-wrap gap-3 text-xs">
            <a
              href={coin.website}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-lg border border-[var(--ap-border)] bg-[var(--ap-bg)] px-3 py-1.5 font-medium text-[var(--ap-ink)] no-underline hover:border-[var(--ap-ink)]"
            >
              Official Website <ArrowUpRight className="h-3 w-3" />
            </a>
            <a
              href={coin.explorer}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-lg border border-[var(--ap-border)] bg-[var(--ap-bg)] px-3 py-1.5 font-medium text-[var(--ap-emerald)] no-underline hover:border-[var(--ap-emerald)]"
            >
              Block Explorer <ArrowUpRight className="h-3 w-3" />
            </a>
            {coin.github ? (
              <a
                href={coin.github}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-lg border border-[var(--ap-border)] bg-[var(--ap-bg)] px-3 py-1.5 font-medium text-[var(--ap-ink)] no-underline hover:border-[var(--ap-ink)]"
              >
                GitHub <ArrowUpRight className="h-3 w-3" />
              </a>
            ) : null}
          </div>
        </section>

        {/* Dynamic Coin FAQ (AEO FAQPage) */}
        <section className="mt-10 border-t border-[var(--ap-border)] pt-8">
          <h2 className="font-display text-xl font-semibold text-[var(--ap-ink)] sm:text-2xl">
            {isZh ? `${coin.name} (${coin.symbol}) 常见核验问答` : `${coin.name} (${coin.symbol}) Verified FAQ`}
          </h2>
          <div className="mt-4 space-y-3">
            {faqs.map(([q, a]) => (
              <div key={q} className="ap-card p-5">
                <h3 className="text-sm font-bold text-[var(--ap-ink)] sm:text-base">{q}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--ap-ink-muted)]">{a}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Mesh Internal Links to Peer Assets */}
        <section className="mt-10 border-t border-[var(--ap-border)] pt-8">
          <h2 className="font-display text-xl font-semibold text-[var(--ap-ink)]">
            {isZh ? "延伸行情实体页" : "More Tracked Assets"}
          </h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {peers.map((p) => (
              <Link
                key={p.slug}
                href={`/${l}/market/${p.slug}/`}
                className="ap-card-interactive flex flex-col justify-between p-4 no-underline"
              >
                <div>
                  <div className="text-sm font-bold text-[var(--ap-ink)]">
                    {p.name} ({p.symbol})
                  </div>
                  <div className="font-mono-num mt-1 text-base font-semibold text-[var(--ap-emerald)]">
                    {fmtMarketPrice(p.priceUsd)}
                  </div>
                </div>
                <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[var(--ap-ink-muted)]">
                  {isZh ? "查看详情" : "View entity"}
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
