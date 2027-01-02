import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Compass,
  SlidersHorizontal,
  Sparkles,
} from "lucide-react";
import { getSnapshot } from "@/lib/data";
import { LANGS, LANG_META, SITE_ORIGIN, normalizeAilgnsUrl, type Lang } from "@/lib/i18n";
import {
  PRODUCT_CATEGORY_LABELS,
  getCryptoProductBySlug,
  getCryptoProducts,
  getProductsHubCopy,
} from "@/lib/products";
import {
  getAllProductEntities,
  getCrossProductSpotlights,
  getEntitiesByProduct,
  getProductEntity,
} from "@/lib/productEntities";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { LiveTickerStrip } from "@/components/LiveTickerStrip";
import { ProductInteractiveHost } from "@/components/products/ProductInteractiveHost";
import { EntityComparisonRadar } from "@/components/products/EntityComparisonRadar";

export function generateStaticParams() {
  const entities = getAllProductEntities();
  const params: { lang: string; slug: string; entity: string }[] = [];
  for (const lang of LANGS) {
    for (const ent of entities) {
      params.push({ lang, slug: ent.productSlug, entity: ent.entitySlug });
    }
  }
  return params;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string; slug: string; entity: string }>;
}): Promise<Metadata> {
  const { lang, slug, entity } = await params;
  if (!LANGS.includes(lang as Lang)) return {};
  const ent = getProductEntity(slug, entity);
  if (!ent) return {};
  const l = lang as Lang;
  const loc = ent.locales[l];
  return {
    title: `${loc.title} — AnubisPulse`,
    description: loc.directAnswer.slice(0, 160),
    keywords: ent.keywords,
    alternates: {
      canonical: `${SITE_ORIGIN}/${l}/products/${slug}/${entity}/`,
      languages: {
        "x-default": `${SITE_ORIGIN}/en/products/${slug}/${entity}/`,
        "zh-Hans": `${SITE_ORIGIN}/zh/products/${slug}/${entity}/`,
        en: `${SITE_ORIGIN}/en/products/${slug}/${entity}/`,
        ko: `${SITE_ORIGIN}/ko/products/${slug}/${entity}/`,
        hi: `${SITE_ORIGIN}/hi/products/${slug}/${entity}/`,
      },
    },
  };
}

function toneClasses(tone?: string): string {
  if (tone === "emerald") return "bg-[var(--ap-emerald-bg)] text-[var(--ap-emerald)]";
  if (tone === "danger") return "bg-[var(--ap-danger-bg)] text-[var(--ap-danger)]";
  if (tone === "amber") return "bg-[var(--ap-amber-bg)] text-[var(--ap-amber)]";
  return "bg-[var(--ap-surface-subtle)] text-[var(--ap-ink-muted)]";
}

export default async function ProductEntityDetailPage({
  params,
}: {
  params: Promise<{ lang: string; slug: string; entity: string }>;
}) {
  const { lang, slug, entity } = await params;
  if (!LANGS.includes(lang as Lang)) notFound();
  const prod = getCryptoProductBySlug(slug);
  const ent = getProductEntity(slug, entity);
  if (!prod || !ent) notFound();

  const l = lang as Lang;
  const loc = ent.locales[l];
  const prodLoc = prod.locales[l];
  const hubCopy = getProductsHubCopy(l);
  const snap = getSnapshot();
  const canonical = `${SITE_ORIGIN}/${l}/products/${slug}/${entity}/`;
  const parentUrl = `${SITE_ORIGIN}/${l}/products/${slug}/`;
  const targetCta = normalizeAilgnsUrl(ent.ctaUrl);

  const siblings = getEntitiesByProduct(prod.slug).filter((e) => e.entitySlug !== entity);
  const crossLinks = getCrossProductSpotlights(prod.slug, ent.index, 4);
  const productLookup = new Map(getCryptoProducts().map((p) => [p.slug, p]));

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_ORIGIN}/${l}/` },
          { "@type": "ListItem", position: 2, name: hubCopy.navLabel, item: `${SITE_ORIGIN}/${l}/products/` },
          { "@type": "ListItem", position: 3, name: prodLoc.shortTitle, item: parentUrl },
          { "@type": "ListItem", position: 4, name: loc.shortTitle, item: canonical },
        ],
      },
      {
        "@type": "WebApplication",
        name: loc.title,
        alternateName: [loc.shortTitle, `${prod.benchmark} ${loc.badge}`],
        description: loc.directAnswer,
        url: canonical,
        inLanguage: LANG_META[l].hreflang,
        applicationCategory: "FinanceApplication",
        operatingSystem: "Web",
        browserRequirements: "Requires JavaScript",
        dateModified: snap.updated_utc,
        isPartOf: { "@type": "WebApplication", name: prodLoc.title, url: parentUrl },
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
      <SiteHeader lang={l} currentPath="products" slug={slug} subSlug={entity} />
      <LiveTickerStrip lang={l} snap={snap} />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-10">
        {/* Top Breadcrumb Navigation */}
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center justify-between gap-2 text-xs"
        >
          <div className="flex flex-wrap items-center gap-1.5 text-[var(--ap-ink-muted)]">
            <Link
              href={`/${l}/products/`}
              className="font-semibold text-[var(--ap-ink-muted)] no-underline hover:text-[var(--ap-ink)]"
            >
              {hubCopy.navLabel}
            </Link>
            <span aria-hidden="true">/</span>
            <Link
              href={`/${l}/products/${slug}/`}
              className="inline-flex items-center gap-1 font-semibold text-[var(--ap-emerald)] no-underline hover:underline"
            >
              <ArrowLeft className="h-3 w-3" aria-hidden="true" />
              {prodLoc.shortTitle}
            </Link>
            <span aria-hidden="true">/</span>
            <span className="font-semibold text-[var(--ap-ink)]">{loc.shortTitle}</span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="rounded border border-[var(--ap-emerald-border)] bg-[var(--ap-emerald-bg)] px-2.5 py-0.5 font-mono-num font-semibold text-[var(--ap-emerald)]">
              #{String(ent.index).padStart(2, "0")}/75 · vs {prod.benchmark}
            </span>
            <span className="rounded bg-[var(--ap-surface-subtle)] px-2 py-0.5 font-medium text-[var(--ap-ink-muted)]">
              {loc.badge}
            </span>
          </div>
        </nav>

        {/* Page Header */}
        <header className="mt-4 max-w-4xl">
          <h1 className="font-display text-2xl font-semibold leading-tight text-[var(--ap-ink)] sm:text-4xl">
            {loc.title}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[var(--ap-ink-muted)] sm:text-base">
            {loc.tagline}
          </p>
        </header>

        {/* AEO Position-Zero Direct Answer Card */}
        <section className="mt-5 rounded-xl border border-[var(--ap-emerald-border)] bg-[var(--ap-emerald-bg)] p-4 sm:p-5">
          <div className="flex items-center gap-1.5 text-xs font-bold text-[var(--ap-emerald)]">
            <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            {l === "zh"
              ? "AEO Position-Zero 核心直答（链上与基准数据核验）"
              : l === "ko"
              ? "AEO Position-Zero 핵심 요약"
              : l === "hi"
              ? "AEO Position-Zero सीधा उत्तर"
              : "AEO Position-Zero Direct Answer"}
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
            <Link
              href={`/${l}/products/${slug}/`}
              className="ap-btn-secondary !min-h-[40px] text-xs"
            >
              {l === "zh"
                ? `返回 ${prodLoc.shortTitle} 主终端`
                : l === "ko"
                ? `${prodLoc.shortTitle} 메인 터미널`
                : l === "hi"
                ? `${prodLoc.shortTitle} मुख्य टर्मिनल`
                : `Open Full ${prodLoc.shortTitle}`}
            </Link>
          </div>
        </section>

        {/* 4 Benchmark KPI Cards */}
        <section className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {ent.metrics.map((card) => (
            <div key={card.label.en} className="ap-card flex flex-col justify-between p-4">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[var(--ap-ink-muted)]">
                    {card.label[l]}
                  </span>
                  {card.delta ? (
                    <span
                      className={`rounded px-1.5 py-0.5 font-mono-num text-[10px] font-bold ${toneClasses(
                        card.tone
                      )}`}
                    >
                      {card.delta}
                    </span>
                  ) : null}
                </div>
                <div className="font-mono-num mt-1.5 text-xl font-bold text-[var(--ap-ink)]">
                  {card.value}
                </div>
              </div>
              <p className="mt-2 text-[11px] leading-relaxed text-[var(--ap-ink-subtle)]">
                {card.note[l]}
              </p>
            </div>
          ))}
        </section>

        {/* 5-Axis Radar + Actionable Key Takeaways */}
        <section className="mt-6 grid gap-5 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <EntityComparisonRadar
              axes={ent.radar}
              lang={l}
              entityLabel={loc.shortTitle}
            />
          </div>

          <div className="ap-card flex flex-col justify-between p-5 lg:col-span-5">
            <div>
              <div className="flex items-center gap-1.5 text-xs font-bold text-[var(--ap-emerald)]">
                <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                {l === "zh"
                  ? "本专题核心实战要点"
                  : l === "ko"
                  ? "핵심 실전 체크포인트"
                  : l === "hi"
                  ? "प्रमुख एक्शन पॉइंट्स"
                  : "Actionable Playbook Takeaways"}
              </div>
              <ol className="mt-3 space-y-3">
                {loc.keyTakeaways.map((tip, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-xs leading-relaxed text-[var(--ap-ink)] sm:text-sm">
                    <span className="font-mono-num mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--ap-ink)] text-[10px] font-bold text-white">
                      {i + 1}
                    </span>
                    <span>{tip}</span>
                  </li>
                ))}
              </ol>
            </div>

            <div className="mt-4 rounded-xl border border-[var(--ap-border)] bg-[var(--ap-bg)] p-3.5 text-xs text-[var(--ap-ink-muted)]">
              <div className="flex items-center gap-1.5 font-semibold text-[var(--ap-ink)]">
                <SlidersHorizontal className="h-3.5 w-3.5 text-[var(--ap-emerald)]" aria-hidden="true" />
                {l === "zh"
                  ? "交互面板预载状态"
                  : l === "ko"
                  ? "터미널 사전 입력 설정"
                  : l === "hi"
                  ? "टर्मिनल प्री-लोडेड सेटिंग"
                  : "Pre-Loaded Terminal State"}
              </div>
              <p className="mt-1 leading-relaxed">{loc.methodologyNote}</p>
            </div>
          </div>
        </section>

        {/* Live Interactive Terminal with Entity Preset */}
        <section className="mt-7">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-xl font-semibold text-[var(--ap-ink)] sm:text-2xl">
              {l === "zh"
                ? `${loc.shortTitle} · 实时交互终端（已预载专属参数）`
                : l === "ko"
                ? `${loc.shortTitle} · 실시간 인터랙티브 터미널`
                : l === "hi"
                ? `${loc.shortTitle} · लाइव इंटरैक्टिव टर्मिनल`
                : `${loc.shortTitle} — Live Interactive Terminal`}
            </h2>
            <span className="rounded bg-[var(--ap-surface-subtle)] px-2.5 py-1 font-mono-num text-[11px] font-semibold text-[var(--ap-ink-muted)]">
              {PRODUCT_CATEGORY_LABELS[prod.category][l]} · vs {prod.benchmark}
            </span>
          </div>
          <ProductInteractiveHost
            slug={prod.slug}
            lang={l}
            snap={snap}
            preset={ent.preset}
          />
        </section>

        {/* Dedicated AiLGNS Conversion Banner */}
        <section className="ap-card mt-9 border-[var(--ap-ink)] bg-[var(--ap-ink)] p-5 text-white sm:p-6">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
            <div className="max-w-2xl">
              <div className="font-mono-num text-[11px] font-semibold uppercase tracking-wider text-emerald-400">
                AiLGNS Non-Custodial Execution · #/{ent.ctaRoute}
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

        {/* Entity-Specific Long-Tail FAQ */}
        <section className="mt-10 border-t border-[var(--ap-border)] pt-8">
          <h2 className="font-display text-xl font-semibold text-[var(--ap-ink)] sm:text-2xl">
            {l === "zh"
              ? `${loc.shortTitle} · 深度常见问题与核验`
              : `${loc.shortTitle} — Frequently Asked Questions`}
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

        {/* Same-Terminal Peer Entities Matrix */}
        <section className="mt-10 border-t border-[var(--ap-border)] pt-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-xl font-semibold text-[var(--ap-ink)]">
                {l === "zh"
                  ? `${prodLoc.shortTitle} · 同终端其他深度专题 (${siblings.length})`
                  : `${prodLoc.shortTitle} — More Deep-Dive Modules (${siblings.length})`}
              </h2>
              <p className="mt-0.5 text-xs text-[var(--ap-ink-muted)]">
                {l === "zh"
                  ? "一键切换同终端预设场景，横向对比指标与实时交互数据"
                  : "Switch across pre-configured scenarios in the same analytics terminal"}
              </p>
            </div>
            <Link
              href={`/${l}/products/${slug}/`}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--ap-emerald)] no-underline hover:underline"
            >
              {l === "zh" ? "查看该终端全览" : "Terminal Overview"}
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {siblings.map((sib) => {
              const sloc = sib.locales[l];
              const m0 = sib.metrics[0];
              return (
                <Link
                  key={sib.entitySlug}
                  href={`/${l}/products/${slug}/${sib.entitySlug}/`}
                  className="ap-card-interactive flex flex-col justify-between p-4 no-underline"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <span className="rounded bg-[var(--ap-emerald-bg)] px-2 py-0.5 font-semibold text-[var(--ap-emerald)]">
                        {sloc.badge}
                      </span>
                      {m0 ? (
                        <span className="font-mono-num font-bold text-[var(--ap-ink)]">
                          {m0.value}
                        </span>
                      ) : null}
                    </div>
                    <div className="mt-2 text-sm font-bold leading-snug text-[var(--ap-ink)]">
                      {sloc.shortTitle}
                    </div>
                    <p className="mt-1 line-clamp-2 text-xs text-[var(--ap-ink-muted)]">
                      {sloc.tagline}
                    </p>
                  </div>
                  <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[var(--ap-emerald)]">
                    {l === "zh" ? "打开预载专题" : "Open Module"}
                    <ArrowRight className="h-3 w-3" />
                  </span>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Cross-Terminal Discovery Mesh */}
        <section className="mt-9 border-t border-[var(--ap-border)] pt-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display inline-flex items-center gap-2 text-lg font-semibold text-[var(--ap-ink)]">
              <Compass className="h-4 w-4 text-[var(--ap-emerald)]" aria-hidden="true" />
              {l === "zh" ? "跨终端热门专题交叉推荐" : "Explore Across Other Terminals"}
            </h2>
            <Link
              href={`/${l}/products/`}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--ap-emerald)] no-underline hover:underline"
            >
              {l === "zh" ? "全部 10 终端 · 75 专题" : "All 10 Terminals · 75 Modules"}
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {crossLinks.map((cl) => {
              const pInfo = productLookup.get(cl.productSlug);
              return (
                <Link
                  key={`${cl.productSlug}-${cl.entitySlug}`}
                  href={`/${l}/products/${cl.productSlug}/${cl.entitySlug}/`}
                  className="ap-card-interactive flex flex-col justify-between p-4 no-underline"
                >
                  <div>
                    <span className="font-mono-num text-[10px] font-semibold text-[var(--ap-ink-subtle)]">
                      {pInfo ? `vs ${pInfo.benchmark}` : cl.productSlug}
                    </span>
                    <div className="mt-1 text-sm font-bold leading-snug text-[var(--ap-ink)]">
                      {cl.locales[l].shortTitle}
                    </div>
                  </div>
                  <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[var(--ap-ink-muted)]">
                    {cl.locales[l].badge}
                    <ArrowRight className="h-3 w-3" />
                  </span>
                </Link>
              );
            })}
          </div>
        </section>
      </main>

      <SiteFooter lang={l} />
    </>
  );
}
