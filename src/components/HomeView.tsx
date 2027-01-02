import Link from "next/link";
import { ArrowRight, ArrowUpRight, ShieldCheck, Sparkles } from "lucide-react";
import { getArticles, getSnapshot } from "@/lib/data";
import {
  COMMUNITY_INVITE_URL,
  SITE_ORIGIN,
  UI,
  ailgnsUrl,
  fmtNum,
  fmtUsd,
  type Lang,
} from "@/lib/i18n";
import { getCryptoProducts, getProductsHubCopy } from "@/lib/products";
import { SiteHeader } from "./SiteHeader";
import { SiteFooter } from "./SiteFooter";
import { LiveTickerStrip } from "./LiveTickerStrip";
import { ToolsWorkbench } from "./ToolsWorkbench";

export function HomeView({ lang }: { lang: Lang }) {
  const t = UI[lang];
  const snap = getSnapshot();
  const articles = getArticles();
  const cryptoProducts = getCryptoProducts();
  const productsHub = getProductsHubCopy(lang);
  const { anubis, otc_benchmark } = snap;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${SITE_ORIGIN}/#website`,
        url: `${SITE_ORIGIN}/`,
        name: "AnubisPulse",
        description: t.heroSubtitle,
        inLanguage: ["zh-Hans", "en", "ko", "hi"],
      },
      {
        "@type": "Dataset",
        name: "Anubis Chain (ID 6714) Live Pool & OTC Savings Telemetry",
        description: snap.source_note,
        url: `${SITE_ORIGIN}/${lang}/`,
        dateModified: snap.updated_utc,
        creator: { "@type": "Organization", name: "AnubisPulse", url: `${SITE_ORIGIN}/` },
        variableMeasured: [
          `Anubis Block #${anubis.block_number}`,
          `AiLGNS Spot Price ${anubis.ailgns_price_dai} DAI`,
          `LGNS Spot Price ${anubis.lgns_price_dai} DAI`,
          `Verified OTC Savings ${otc_benchmark.saved_dai} DAI across ${otc_benchmark.trades} trades`,
        ],
      },
    ],
  };

  const poolRows = [
    {
      name: "AiLGNS / DAI",
      pair: "0x0a1cce65d995c6c5100e6f5ba3c388ef34cecaf0",
      spot: fmtUsd(anubis.ailgns_price_dai, 2),
      tvl: fmtUsd(anubis.ailgns_dai_tvl_dai, 0),
      gross: "—",
      carpool: "—",
      href: ailgnsUrl("otc"),
      cta: t.openOtc,
    },
    {
      name: "AiLGNS / LGNS",
      pair: anubis.pools.lgns.pair,
      spot: `$${anubis.pools.lgns.price_dai.toFixed(4)}`,
      tvl: fmtUsd(anubis.pools.lgns.tvl_dai, 0),
      gross: `${anubis.pools.lgns.gross_apr_pct}%`,
      carpool: `${anubis.pools.lgns.carpool_442_est_apr_pct}%`,
      href: ailgnsUrl("lpmatch"),
      cta: t.openCarpool,
    },
    {
      name: "AiLGNS / gLGNS",
      pair: anubis.pools.glgns.pair,
      spot: fmtUsd(anubis.pools.glgns.price_dai, 0),
      tvl: fmtUsd(anubis.pools.glgns.tvl_dai, 0),
      gross: `${anubis.pools.glgns.gross_apr_pct}%`,
      carpool: `${anubis.pools.glgns.carpool_442_est_apr_pct}%`,
      href: ailgnsUrl("lpmatch"),
      cta: t.openCarpool,
    },
  ];

  const ecoRows = [
    {
      site: "ailgns.dev",
      href: ailgnsUrl(""),
      type: lang === "zh" ? "独立社区工具站" : "Independent Community Hub",
      scope:
        lang === "zh"
          ? "非托管 OTC 担保（挂单 0%/吃单 1%）、LP 拼车（442）、6 链聚合与美股闪兑、0 KYC 永续、0 费跨链桥、中文账本 #/scan"
          : "Non-custodial OTC escrow (0% maker / 1% taker), LP Carpool (442), 6-chain & US stock swap, 0-KYC perps, USDT bridge & explorer #/scan",
    },
    {
      site: "origindefi.io",
      href: "https://origindefi.io/",
      type: lang === "zh" ? "第三方协议网站" : "Third-Party Protocol",
      scope:
        lang === "zh"
          ? "Origin DeFi 主协议（LGNS 质押、债券与生态入口，Web3 钱包直连）"
          : "Origin DeFi main staking & bond protocol (Web3 wallet login only)",
    },
    {
      site: "anubis.origindefi.io/swap",
      href: "https://anubis.origindefi.io/swap",
      type: lang === "zh" ? "第三方协议网站" : "Third-Party DEX",
      scope:
        lang === "zh"
          ? "Anubis 主网官方 DEX 兑换（卖出 LGNS 适用动态 45%–50% 卖出税 + 0.3% 池子费）"
          : "Anubis Chain DEX swap (LGNS sells incur ~45%–50% dynamic sell tax + 0.3% pool fee)",
    },
    {
      site: "awakehelix.io/#/swap",
      href: COMMUNITY_INVITE_URL,
      type: lang === "zh" ? "第三方协议 · 社区邀请入口" : "Third-Party Protocol (Community Invite)",
      scope:
        lang === "zh"
          ? "AWAKE HELIX 协议（AiLGNS 兑换、创世计划、LP 质押与社区激活；链接由 AiLGNS 社区提供）"
          : "AWAKE HELIX protocol (AiLGNS swap, Genesis Plan, LP staking; invite link provided by AiLGNS community)",
    },
  ];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <SiteHeader lang={lang} currentPath="home" />
      <LiveTickerStrip lang={lang} snap={snap} />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6 sm:py-14">
        {/* Hero */}
        <section className="grid gap-8 border-b border-[var(--ap-border)] pb-12 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <h1 className="font-display text-3xl font-semibold leading-[1.15] text-[var(--ap-ink)] sm:text-5xl">
              {t.heroTitle}
            </h1>
            <p
              data-speakable="true"
              className="mt-4 max-w-2xl text-base leading-relaxed text-[var(--ap-ink-muted)]"
            >
              {t.heroSubtitle}
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href={`/${lang}/products/`} className="ap-btn-primary">
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                {productsHub.navLabel}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link href={`/${lang}/tools/`} className="ap-btn-secondary">
                {t.heroCtaTools}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <a
                href={ailgnsUrl("otc")}
                target="_blank"
                rel="noopener noreferrer"
                className="ap-btn-secondary"
              >
                {t.heroCtaOtc}
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
            <p className="mt-4 inline-flex items-center gap-1.5 text-xs text-[var(--ap-ink-subtle)]">
              <ShieldCheck className="h-3.5 w-3.5 text-[var(--ap-emerald)] shrink-0" aria-hidden="true" />
              {t.heroNote}
            </p>
          </div>

          <div className="ap-card p-5 lg:col-span-4">
            <dl className="divide-y divide-[var(--ap-border)] text-sm">
              <div className="flex items-baseline justify-between py-2.5 first:pt-0">
                <dt className="text-xs text-[var(--ap-ink-muted)]">Anubis Chain ID</dt>
                <dd className="font-mono-num font-semibold">6714 · Epoch {anubis.epoch}</dd>
              </div>
              <div className="flex items-baseline justify-between py-2.5">
                <dt className="text-xs text-[var(--ap-ink-muted)]">AiLGNS / DAI</dt>
                <dd className="font-mono-num font-semibold">{fmtUsd(anubis.ailgns_price_dai, 2)}</dd>
              </div>
              <div className="flex items-baseline justify-between py-2.5">
                <dt className="text-xs text-[var(--ap-ink-muted)]">LGNS (Anubis)</dt>
                <dd className="font-mono-num font-semibold">${anubis.lgns_price_dai.toFixed(4)}</dd>
              </div>
              <div className="flex items-baseline justify-between py-2.5">
                <dt className="text-xs text-[var(--ap-ink-muted)]">{t.tickerOtcSaved}</dt>
                <dd className="font-mono-num font-bold text-[var(--ap-emerald)]">
                  {fmtUsd(otc_benchmark.saved_dai || 0, 0)}
                </dd>
              </div>
              <div className="flex items-baseline justify-between pt-2.5">
                <dt className="text-xs text-[var(--ap-ink-muted)]">OTC Escrow Fills</dt>
                <dd className="font-mono-num font-semibold">
                  {fmtNum(otc_benchmark.trades || 0, 0)} · {fmtUsd(otc_benchmark.volume_dai || 0, 0)}
                </dd>
              </div>
            </dl>
          </div>
        </section>

        {/* Live Pools Telemetry Table */}
        <section className="py-12 border-b border-[var(--ap-border)]">
          <div className="mb-5">
            <h2 className="font-display text-2xl font-semibold text-[var(--ap-ink)] sm:text-3xl">
              {t.poolsHeading}
            </h2>
            <p className="mt-1.5 text-sm text-[var(--ap-ink-muted)]">{t.poolsSub}</p>
          </div>

          <div className="ap-card overflow-x-auto">
            <table className="w-full min-w-[620px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--ap-border)] bg-[var(--ap-surface-subtle)] text-xs text-[var(--ap-ink-muted)]">
                  <th className="px-4 py-3 font-semibold">{t.colPool}</th>
                  <th className="px-4 py-3 text-right font-semibold">{t.colSpot}</th>
                  <th className="px-4 py-3 text-right font-semibold">{t.colTvl}</th>
                  <th className="px-4 py-3 text-right font-semibold">{t.colGrossApr}</th>
                  <th className="px-4 py-3 text-right font-semibold">{t.colCarpoolApr}</th>
                  <th className="px-4 py-3 text-right font-semibold">{t.colAction}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--ap-border)]">
                {poolRows.map((row) => (
                  <tr key={row.name} className="hover:bg-[var(--ap-bg)]/60">
                    <td className="px-4 py-3.5">
                      <div className="font-semibold text-[var(--ap-ink)]">{row.name}</div>
                      <div className="font-mono-num text-xs text-[var(--ap-ink-subtle)]">
                        {row.pair.slice(0, 10)}…{row.pair.slice(-6)}
                      </div>
                    </td>
                    <td className="font-mono-num px-4 py-3.5 text-right font-semibold">{row.spot}</td>
                    <td className="font-mono-num px-4 py-3.5 text-right text-[var(--ap-ink-muted)]">
                      {row.tvl}
                    </td>
                    <td className="font-mono-num px-4 py-3.5 text-right font-semibold text-[var(--ap-ink)]">
                      {row.gross}
                    </td>
                    <td className="font-mono-num px-4 py-3.5 text-right font-semibold text-[var(--ap-emerald)]">
                      {row.carpool}
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <a
                        href={row.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-lg border border-[var(--ap-border-strong)] bg-[var(--ap-surface)] px-3 py-1.5 text-xs font-semibold text-[var(--ap-ink)] no-underline hover:border-[var(--ap-ink)]"
                      >
                        {row.cta}
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* 10 Live Crypto Analytics & On-Chain Intelligence Products Matrix */}
        <section className="py-12 border-b border-[var(--ap-border)]">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--ap-emerald-border)] bg-[var(--ap-emerald-bg)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--ap-emerald)]">
                <Sparkles className="h-3 w-3" aria-hidden="true" />
                {productsHub.badge}
              </span>
              <h2 className="font-display mt-2 text-2xl font-semibold text-[var(--ap-ink)] sm:text-3xl">
                {productsHub.title}
              </h2>
              <p className="mt-1.5 max-w-2xl text-sm text-[var(--ap-ink-muted)]">
                {productsHub.subtitle}
              </p>
            </div>
            <Link
              href={`/${lang}/products/`}
              className="inline-flex items-center gap-1 text-sm font-semibold text-[var(--ap-emerald)] no-underline hover:underline"
            >
              {lang === "zh" ? "进入 10 大产品总览" : lang === "ko" ? "전체 10대 제품 보기" : lang === "hi" ? "सभी 10 प्रोडक्ट्स देखें" : "Explore All 10 Products"}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-5">
            {cryptoProducts.map((prod) => {
              const loc = prod.locales[lang];
              return (
                <Link
                  key={prod.slug}
                  href={`/${lang}/products/${prod.slug}/`}
                  className="ap-card-interactive flex flex-col justify-between p-4 no-underline"
                >
                  <div>
                    <div className="flex items-center justify-between gap-1 font-mono-num text-[11px]">
                      <span className="font-bold text-[var(--ap-emerald)]">
                        #{String(prod.index).padStart(2, "0")}
                      </span>
                      <span className="rounded bg-[var(--ap-surface-subtle)] px-1.5 py-0.5 text-[10px] font-semibold text-[var(--ap-ink-muted)]">
                        vs {prod.benchmark}
                      </span>
                    </div>
                    <h3 className="mt-2.5 text-sm font-bold leading-snug text-[var(--ap-ink)]">
                      {loc.shortTitle}
                    </h3>
                    <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[var(--ap-ink-muted)]">
                      {loc.tagline}
                    </p>
                  </div>
                  <span className="mt-3 inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--ap-emerald)]">
                    {productsHub.openProduct}
                    <ArrowRight className="h-3 w-3" />
                  </span>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Interactive Zero-Custody Tools */}
        <section className="py-12 border-b border-[var(--ap-border)]">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl font-semibold text-[var(--ap-ink)] sm:text-3xl">
                {t.toolsHeading}
              </h2>
              <p className="mt-1.5 max-w-2xl text-sm text-[var(--ap-ink-muted)]">{t.toolsSub}</p>
            </div>
            <Link
              href={`/${lang}/tools/`}
              className="inline-flex items-center gap-1 text-sm font-semibold text-[var(--ap-emerald)] no-underline hover:underline"
            >
              {t.viewAllTools}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <ToolsWorkbench lang={lang} snap={snap} compact />
        </section>

        {/* Dispatches Grid */}
        <section className="py-12 border-b border-[var(--ap-border)]">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl font-semibold text-[var(--ap-ink)] sm:text-3xl">
                {t.intelHeading}
              </h2>
              <p className="mt-1.5 max-w-2xl text-sm text-[var(--ap-ink-muted)]">{t.intelSub}</p>
            </div>
            <Link
              href={`/${lang}/intel/`}
              className="inline-flex items-center gap-1 text-sm font-semibold text-[var(--ap-emerald)] no-underline hover:underline"
            >
              {t.viewAllIntel}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {articles.slice(0, 6).map((art) => {
              const loc = art.locales[lang];
              return (
                <Link
                  key={art.slug}
                  href={`/${lang}/intel/${art.slug}/`}
                  className="ap-card-interactive flex flex-col justify-between p-5 no-underline"
                >
                  <div>
                    <div className="flex items-center justify-between text-xs text-[var(--ap-ink-subtle)]">
                      <span className="rounded bg-[var(--ap-surface-subtle)] px-2 py-0.5 font-semibold uppercase">
                        {art.category}
                      </span>
                      <time dateTime={art.date} className="font-mono-num">
                        {art.date}
                      </time>
                    </div>
                    <h3 className="font-display mt-3 text-lg font-semibold leading-snug text-[var(--ap-ink)]">
                      {loc.title}
                    </h3>
                    <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-[var(--ap-ink-muted)]">
                      {loc.summary}
                    </p>
                  </div>
                  <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[var(--ap-emerald)]">
                    {t.readDispatch}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Independent Ecosystem Directory */}
        <section className="pt-12">
          <div className="mb-5">
            <h2 className="font-display text-2xl font-semibold text-[var(--ap-ink)] sm:text-3xl">
              {t.ecosystemHeading}
            </h2>
            <p className="mt-1.5 text-sm text-[var(--ap-ink-muted)]">{t.ecosystemSub}</p>
          </div>

          <div className="ap-card divide-y divide-[var(--ap-border)]">
            {ecoRows.map((row) => (
              <div
                key={row.site}
                className="flex flex-col justify-between gap-2 p-4 sm:flex-row sm:items-center sm:px-5"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <a
                      href={row.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-mono-num inline-flex items-center gap-1 text-sm font-bold text-[var(--ap-ink)] no-underline hover:text-[var(--ap-emerald)]"
                    >
                      {row.site}
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                    <span className="rounded-md bg-[var(--ap-surface-subtle)] px-2 py-0.5 text-xs font-medium text-[var(--ap-ink-muted)]">
                      {row.type}
                    </span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-[var(--ap-ink-muted)]">
                    {row.scope}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>

      <SiteFooter lang={lang} />
    </>
  );
}
