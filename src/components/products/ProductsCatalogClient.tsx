"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Activity,
  ArrowRight,
  BarChart3,
  CircleDot,
  Flame,
  Gauge,
  Layers,
  LineChart,
  Radar,
  Scale,
  Search,
  ShieldCheck,
  X,
} from "lucide-react";
import type { Lang } from "@/lib/i18n";
import {
  PRODUCT_CATEGORY_LABELS,
  type CryptoProduct,
  type ProductCategory,
  type ProductSlug,
} from "@/lib/products";
import type { LocalizedEntitySummary } from "@/lib/productEntities";

const ICON_MAP: Record<ProductSlug, typeof Radar> = {
  "coingecko-radar": Radar,
  "coinmarketcap-sentiment": Gauge,
  "dexscreener-pools": Activity,
  "dextools-score": ShieldCheck,
  "coinglass-derivatives": Flame,
  "tradingview-signals": LineChart,
  "artemis-chains": Layers,
  "tokenterminal-revenue": BarChart3,
  "polymarket-odds": Scale,
  "cryptobubbles-heatmap": CircleDot,
};

const CATEGORIES: (ProductCategory | "all")[] = [
  "all",
  "markets",
  "onchain",
  "derivatives",
  "fundamentals",
  "predictions",
];

export function ProductsCatalogClient({
  lang,
  products,
  entities,
  openLabel,
}: {
  lang: Lang;
  products: CryptoProduct[];
  entities: LocalizedEntitySummary[];
  openLabel: string;
}) {
  const [cat, setCat] = useState<ProductCategory | "all">("all");
  const [q, setQ] = useState("");
  const [entityProdTab, setEntityProdTab] = useState<ProductSlug | "all">("all");

  const productBySlug = useMemo(
    () => new Map(products.map((p) => [p.slug, p])),
    [products]
  );

  const entitiesByProduct = useMemo(() => {
    const m = new Map<ProductSlug, LocalizedEntitySummary[]>();
    for (const e of entities) {
      const arr = m.get(e.productSlug) || [];
      arr.push(e);
      m.set(e.productSlug, arr);
    }
    return m;
  }, [entities]);

  const cleanQ = q.trim().toLowerCase();

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      if (cat !== "all" && p.category !== cat) return false;
      if (!cleanQ) return true;
      const loc = p.locales[lang];
      const subHit = (entitiesByProduct.get(p.slug) || []).some(
        (e) =>
          e.shortTitle.toLowerCase().includes(cleanQ) ||
          e.title.toLowerCase().includes(cleanQ) ||
          e.entitySlug.toLowerCase().includes(cleanQ)
      );
      return (
        subHit ||
        loc.title.toLowerCase().includes(cleanQ) ||
        loc.tagline.toLowerCase().includes(cleanQ) ||
        p.benchmark.toLowerCase().includes(cleanQ) ||
        p.slug.toLowerCase().includes(cleanQ)
      );
    });
  }, [products, cat, cleanQ, lang, entitiesByProduct]);

  const matchedEntities = useMemo(() => {
    return entities.filter((e) => {
      const p = productBySlug.get(e.productSlug);
      if (cat !== "all" && p && p.category !== cat) return false;
      if (!cleanQ && entityProdTab !== "all" && e.productSlug !== entityProdTab) {
        return false;
      }
      if (!cleanQ) return true;
      return (
        e.shortTitle.toLowerCase().includes(cleanQ) ||
        e.title.toLowerCase().includes(cleanQ) ||
        e.badge.toLowerCase().includes(cleanQ) ||
        e.tagline.toLowerCase().includes(cleanQ) ||
        e.entitySlug.toLowerCase().includes(cleanQ) ||
        e.keywords.some((k) => k.toLowerCase().includes(cleanQ)) ||
        (p ? p.benchmark.toLowerCase().includes(cleanQ) : false)
      );
    });
  }, [entities, productBySlug, cat, cleanQ, entityProdTab]);

  const placeholder =
    lang === "zh"
      ? "全局搜索 10 大终端 + 75 个专题（如 LGNS、Solana、爆仓、RSI、Tether、Kelly、Meme）..."
      : lang === "ko"
      ? "10대 터미널 + 75개 심층 모듈 통합 검색 (LGNS, Solana, 청산, RSI, Tether, Kelly)..."
      : lang === "hi"
      ? "10 टर्मिनल + 75 डीप मॉड्यूल्स खोजें (LGNS, Solana, RSI, Tether, Kelly, Meme)..."
      : "Search all 10 terminals + 75 deep-dive modules (e.g. LGNS, Solana, funding, RSI, Tether, Kelly)...";

  return (
    <div className="space-y-8">
      {/* Global Omnibox Search + Category Bar */}
      <div className="ap-card border-[var(--ap-emerald-border)] bg-[var(--ap-surface)] p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-bold text-[var(--ap-ink)]">
            {lang === "zh"
              ? `全局即时检索 · 10 大交互终端 × ${entities.length} 个深度专题（${entities.length * 4} 四语页）`
              : lang === "ko"
              ? `통합 실시간 검색 · 10대 터미널 × ${entities.length}개 심층 모듈 (${entities.length * 4}개 4개국어 페이지)`
              : lang === "hi"
              ? `ग्लोबल इंस्टेंट सर्च · 10 टर्मिनल × ${entities.length} मॉड्यूल्स (${entities.length * 4} पेज)`
              : `Global Instant Search · 10 Live Terminals × ${entities.length} Deep-Dive Modules (${entities.length * 4} Localized Pages)`}
          </span>
          {cleanQ ? (
            <span className="font-mono-num font-semibold text-[var(--ap-emerald)]">
              {filteredProducts.length} {lang === "zh" ? "终端" : "terminals"} ·{" "}
              {matchedEntities.length} {lang === "zh" ? "专题" : "modules"}
            </span>
          ) : null}
        </div>

        <label className="relative mt-3 flex w-full items-center">
          <Search className="pointer-events-none absolute left-3.5 h-4 w-4 text-[var(--ap-ink-subtle)]" />
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={placeholder}
            className="min-h-[46px] w-full rounded-xl border border-[var(--ap-border-strong)] bg-[var(--ap-bg)] pl-10 pr-10 text-sm text-[var(--ap-ink)] placeholder:text-[var(--ap-ink-subtle)]"
          />
          {q ? (
            <button
              type="button"
              onClick={() => setQ("")}
              aria-label="Clear search"
              className="absolute right-3 inline-flex h-7 w-7 items-center justify-center rounded-md text-[var(--ap-ink-muted)] hover:bg-[var(--ap-surface-subtle)] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          ) : null}
        </label>

        {/* Category Tabs */}
        <div className="mt-3 flex flex-wrap gap-1.5">
          {CATEGORIES.map((c) => {
            const active = cat === c;
            return (
              <button
                key={c}
                type="button"
                onClick={() => setCat(c)}
                className={`min-h-[36px] rounded-lg px-3 text-xs font-semibold transition-colors cursor-pointer ${
                  active
                    ? "bg-[var(--ap-ink)] text-white"
                    : "border border-[var(--ap-border)] bg-[var(--ap-surface)] text-[var(--ap-ink-muted)] hover:border-[var(--ap-ink)] hover:text-[var(--ap-ink)]"
                }`}
              >
                {PRODUCT_CATEGORY_LABELS[c][lang]}
              </button>
            );
          })}
        </div>

        {/* Instant Matching Entities Panel when typing */}
        {cleanQ ? (
          <div className="mt-4 border-t border-[var(--ap-border)] pt-4">
            <div className="text-xs font-bold text-[var(--ap-ink-muted)]">
              {lang === "zh"
                ? `匹配的深度专题实体 (${matchedEntities.length})`
                : `Matching Deep-Dive Modules (${matchedEntities.length})`}
            </div>
            {matchedEntities.length > 0 ? (
              <div className="mt-2.5 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                {matchedEntities.slice(0, 18).map((ent) => {
                  const p = productBySlug.get(ent.productSlug);
                  return (
                    <Link
                      key={`${ent.productSlug}-${ent.entitySlug}`}
                      href={`/${lang}/products/${ent.productSlug}/${ent.entitySlug}/`}
                      className="flex flex-col justify-between rounded-xl border border-[var(--ap-border)] bg-[var(--ap-bg)]/60 p-3 no-underline transition-colors hover:border-[var(--ap-emerald)]"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 text-[10px]">
                          <span className="font-mono-num font-semibold text-[var(--ap-emerald)]">
                            {p ? `vs ${p.benchmark}` : ent.productSlug} · {ent.badge}
                          </span>
                          <span className="font-mono-num font-bold text-[var(--ap-ink)]">
                            {ent.leadMetricValue}
                          </span>
                        </div>
                        <div className="mt-1 text-xs font-bold text-[var(--ap-ink)]">
                          {ent.shortTitle}
                        </div>
                      </div>
                      <span className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--ap-emerald)]">
                        {lang === "zh" ? "直达预载终端" : "Open Module"}
                        <ArrowRight className="h-3 w-3" />
                      </span>
                    </Link>
                  );
                })}
              </div>
            ) : (
              <p className="mt-2 text-xs text-[var(--ap-ink-subtle)]">
                {lang === "zh"
                  ? "未命中对应专题，请尝试输入币种代码（BTC/SOL/LGNS）、公链名或指标名（RSI/Kelly）。"
                  : "No modules matched. Try a ticker (BTC, SOL, LGNS), chain name, or indicator (RSI, Kelly)."}
              </p>
            )}
          </div>
        ) : null}
      </div>

      {/* 10-Product Cards Grid with Embedded Sub-Entity Quick Links */}
      <div className="grid gap-5 md:grid-cols-2">
        {filteredProducts.map((p) => {
          const loc = p.locales[lang];
          const Icon = ICON_MAP[p.slug];
          const subs = entitiesByProduct.get(p.slug) || [];
          return (
            <article
              key={p.slug}
              className="ap-card-interactive flex flex-col justify-between p-5 sm:p-6"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="inline-flex items-center gap-1.5 rounded-md border border-[var(--ap-emerald-border)] bg-[var(--ap-emerald-bg)] px-2.5 py-0.5 font-semibold text-[var(--ap-emerald)]">
                    <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>
                      #{String(p.index).padStart(2, "0")} · vs {p.benchmark}
                    </span>
                  </span>
                  <span className="rounded bg-[var(--ap-surface-subtle)] px-2 py-0.5 font-mono-num text-[11px] font-medium text-[var(--ap-ink-muted)]">
                    {PRODUCT_CATEGORY_LABELS[p.category][lang]} · {subs.length}{" "}
                    {lang === "zh" ? "专题" : "modules"}
                  </span>
                </div>

                <h2 className="font-display mt-3.5 text-xl font-semibold leading-snug text-[var(--ap-ink)]">
                  <Link
                    href={`/${lang}/products/${p.slug}/`}
                    className="text-[var(--ap-ink)] no-underline hover:text-[var(--ap-emerald)]"
                  >
                    {loc.title}
                  </Link>
                </h2>

                <p className="mt-2 text-sm leading-relaxed text-[var(--ap-ink-muted)]">
                  {loc.tagline}
                </p>

                {/* Direct 1-click sub-entity pills */}
                {subs.length > 0 ? (
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {subs.map((sub) => (
                      <Link
                        key={sub.entitySlug}
                        href={`/${lang}/products/${p.slug}/${sub.entitySlug}/`}
                        className="rounded-md border border-[var(--ap-border)] bg-[var(--ap-bg)] px-2 py-1 text-[11px] font-semibold text-[var(--ap-ink-muted)] no-underline transition-colors hover:border-[var(--ap-emerald)] hover:bg-[var(--ap-emerald-bg)] hover:text-[var(--ap-emerald)]"
                      >
                        {sub.shortTitle}
                      </Link>
                    ))}
                  </div>
                ) : null}
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--ap-border)] pt-4">
                <span className="font-mono-num text-[11px] text-[var(--ap-ink-subtle)]">
                  {p.benchmarkDomain} · #/{p.ctaRoute}
                </span>
                <Link
                  href={`/${lang}/products/${p.slug}/`}
                  className="ap-btn-primary !min-h-[38px] !px-4 text-xs"
                >
                  {openLabel}
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </article>
          );
        })}
      </div>

      {filteredProducts.length === 0 ? (
        <div className="ap-card p-8 text-center text-sm text-[var(--ap-ink-muted)]">
          {lang === "zh"
            ? "未匹配到对应终端，请清空搜索词查看全部 10 款终端与 75 个专题。"
            : "No matching terminals found. Clear your search filter to view all 10 terminals & 75 modules."}
        </div>
      ) : null}

      {/* Full 75-Module Directory Matrix (Filterable by Terminal) */}
      <section className="border-t border-[var(--ap-border)] pt-8">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <span className="font-mono-num text-[11px] font-bold uppercase tracking-wider text-[var(--ap-emerald)]">
              {entities.length} Modules × 4 Languages = {entities.length * 4} Static Pages
            </span>
            <h2 className="font-display mt-1 text-xl font-semibold text-[var(--ap-ink)] sm:text-2xl">
              {lang === "zh"
                ? "全部 75 个深度专题实体直达索引"
                : lang === "ko"
                ? "전체 75개 심층 크립토 데이터 모듈 인덱스"
                : lang === "hi"
                ? "सभी 75 क्रिप्टो डेटा मॉड्यूल्स डायरेक्टरी"
                : "Complete 75-Module Crypto Intelligence Directory"}
            </h2>
          </div>
          <span className="font-mono-num text-xs text-[var(--ap-ink-subtle)]">
            {matchedEntities.length} / {entities.length}
          </span>
        </div>

        {/* Terminal filter pills */}
        <div className="mt-4 flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setEntityProdTab("all")}
            className={`min-h-[34px] rounded-lg px-2.5 text-xs font-semibold cursor-pointer ${
              entityProdTab === "all"
                ? "bg-[var(--ap-ink)] text-white"
                : "border border-[var(--ap-border)] bg-white text-[var(--ap-ink-muted)]"
            }`}
          >
            {lang === "zh" ? `全部 (${entities.length})` : `All (${entities.length})`}
          </button>
          {products.map((p) => (
            <button
              key={p.slug}
              type="button"
              onClick={() => setEntityProdTab(p.slug)}
              className={`min-h-[34px] rounded-lg px-2.5 text-xs font-semibold cursor-pointer ${
                entityProdTab === p.slug
                  ? "bg-[var(--ap-emerald)] text-white"
                  : "border border-[var(--ap-border)] bg-white text-[var(--ap-ink-muted)] hover:border-[var(--ap-ink)]"
              }`}
            >
              {p.benchmark}
            </button>
          ))}
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {matchedEntities.map((ent) => {
            const p = productBySlug.get(ent.productSlug);
            return (
              <Link
                key={`${ent.productSlug}-${ent.entitySlug}`}
                href={`/${lang}/products/${ent.productSlug}/${ent.entitySlug}/`}
                className="ap-card-interactive flex flex-col justify-between p-4 no-underline"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <span className="font-mono-num font-semibold text-[var(--ap-emerald)]">
                      #{String(ent.index).padStart(2, "0")} · {p ? p.benchmark : ent.productSlug}
                    </span>
                    <span className="font-mono-num font-bold text-[var(--ap-ink)]">
                      {ent.leadMetricValue}
                    </span>
                  </div>
                  <div className="mt-1.5 text-sm font-bold leading-snug text-[var(--ap-ink)]">
                    {ent.shortTitle}
                  </div>
                  <p className="mt-1 line-clamp-2 text-xs text-[var(--ap-ink-muted)]">
                    {ent.tagline}
                  </p>
                </div>
                <div className="mt-3 flex items-center justify-between text-[11px]">
                  <span className="rounded bg-[var(--ap-surface-subtle)] px-2 py-0.5 font-medium text-[var(--ap-ink-muted)]">
                    {ent.badge}
                  </span>
                  <span className="inline-flex items-center gap-1 font-semibold text-[var(--ap-emerald)]">
                    {lang === "zh" ? "进入专题" : "Open"}
                    <ArrowRight className="h-3 w-3" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
