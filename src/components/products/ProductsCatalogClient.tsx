"use client";

import { useState } from "react";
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
} from "lucide-react";
import type { Lang } from "@/lib/i18n";
import {
  PRODUCT_CATEGORY_LABELS,
  type CryptoProduct,
  type ProductCategory,
  type ProductSlug,
} from "@/lib/products";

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
  openLabel,
}: {
  lang: Lang;
  products: CryptoProduct[];
  openLabel: string;
}) {
  const [cat, setCat] = useState<ProductCategory | "all">("all");
  const [q, setQ] = useState("");

  const cleanQ = q.trim().toLowerCase();
  const filtered = products.filter((p) => {
    if (cat !== "all" && p.category !== cat) return false;
    if (!cleanQ) return true;
    const loc = p.locales[lang];
    return (
      loc.title.toLowerCase().includes(cleanQ) ||
      loc.tagline.toLowerCase().includes(cleanQ) ||
      p.benchmark.toLowerCase().includes(cleanQ) ||
      p.slug.toLowerCase().includes(cleanQ)
    );
  });

  const placeholder =
    lang === "zh"
      ? "搜索产品或对标平台（如 CoinGecko、爆仓、枢轴点、气泡图）..."
      : lang === "ko"
      ? "제품 또는 벤치마크 검색 (예: CoinGecko, 펀딩비, 피벗, 버블)..."
      : lang === "hi"
      ? "टूल या बेंचमार्क खोजें (जैसे CoinGecko, फंडिंग, पिवट, बबल)..."
      : "Search product or benchmark (e.g. CoinGecko, funding, pivot, bubbles)...";

  return (
    <div>
      {/* Filter & Search Toolbar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-1.5">
          {CATEGORIES.map((c) => {
            const active = cat === c;
            return (
              <button
                key={c}
                type="button"
                onClick={() => setCat(c)}
                className={`min-h-[38px] rounded-lg px-3 text-xs font-semibold transition-colors cursor-pointer ${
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

        <label className="relative flex w-full items-center sm:w-72">
          <Search className="pointer-events-none absolute left-3 h-4 w-4 text-[var(--ap-ink-subtle)]" />
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={placeholder}
            className="min-h-[40px] w-full rounded-lg border border-[var(--ap-border)] bg-[var(--ap-surface)] pl-9 pr-3 text-sm text-[var(--ap-ink)] placeholder:text-[var(--ap-ink-subtle)]"
          />
        </label>
      </div>

      {/* Product Cards Grid */}
      <div className="mt-6 grid gap-5 md:grid-cols-2">
        {filtered.map((p) => {
          const loc = p.locales[lang];
          const Icon = ICON_MAP[p.slug];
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
                    {PRODUCT_CATEGORY_LABELS[p.category][lang]}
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

      {filtered.length === 0 ? (
        <div className="ap-card mt-6 p-8 text-center text-sm text-[var(--ap-ink-muted)]">
          {lang === "zh"
            ? "未匹配到对应产品，请清空搜索词查看全部 10 款终端。"
            : "No matching products found. Clear your search filter to view all 10 terminals."}
        </div>
      ) : null}
    </div>
  );
}
