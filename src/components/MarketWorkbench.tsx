"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  Calculator,
  CheckCircle2,
  Layers,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import type { Lang } from "@/lib/i18n";
import {
  FIAT_CURRENCY_META,
  fmtCompactUsd,
  fmtMarketPrice,
  fmtSupplyShort,
  type FiatCode,
  type MarketCategory,
  type MarketCoin,
} from "@/lib/market";

type SortKey = "rank" | "priceUsd" | "change24h" | "marketCapUsd" | "volume24hUsd";

const CATEGORIES: ("ALL" | MarketCategory)[] = [
  "ALL",
  "Anubis 6714",
  "Layer 1",
  "DeFi",
  "AI",
  "Stablecoin",
];

function Sparkline({ data, positive }: { data: number[]; positive: boolean }) {
  const w = 88;
  const h = 26;
  const pad = 2;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const span = max - min || 1;
  const pts = data
    .map((v, i) => {
      const x = pad + (i / Math.max(1, data.length - 1)) * (w - pad * 2);
      const y = h - pad - ((v - min) / span) * (h - pad * 2);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="inline-block align-middle" aria-hidden="true">
      <polyline
        fill="none"
        stroke={positive ? "#047857" : "#b91c1c"}
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={pts}
      />
    </svg>
  );
}

export function MarketWorkbench({
  lang,
  initialCoins,
  updatedUtc,
}: {
  lang: Lang;
  initialCoins: MarketCoin[];
  updatedUtc: string;
}) {
  const [coins, setCoins] = useState<MarketCoin[]>(initialCoins);
  const [liveSynced, setLiveSynced] = useState<boolean>(false);
  const [category, setCategory] = useState<"ALL" | MarketCategory>("ALL");
  const [query, setQuery] = useState<string>("");
  const [sortBy, setSortBy] = useState<SortKey>("rank");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");
  const [xray, setXray] = useState<boolean>(false);

  // AEO Converter state
  const [convSlug, setConvSlug] = useState<string>("bitcoin");
  const [convFiat, setConvFiat] = useState<FiatCode>(lang === "zh" ? "CNY" : lang === "ko" ? "KRW" : lang === "hi" ? "INR" : "USD");
  const [convQty, setConvQty] = useState<string>("1");

  // AEO Comparison state
  const [cmpA, setCmpA] = useState<string>("ailgns");
  const [cmpB, setCmpB] = useState<string>("lgns");

  // Optional non-blocking client refresh of live CoinGecko macro quotes
  useEffect(() => {
    const cgIds = initialCoins
      .map((c) => c.coingeckoId)
      .filter((id): id is string => Boolean(id));
    if (!cgIds.length) return;
    let cancelled = false;
    const url = `https://api.coingecko.com/api/v3/simple/price?ids=${cgIds.join(",")}&vs_currencies=usd&include_24hr_change=true`;
    fetch(url, { headers: { Accept: "application/json" } })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: Record<string, { usd?: number; usd_24h_change?: number }> | null) => {
        if (cancelled || !data) return;
        setCoins((prev) =>
          prev.map((coin) => {
            if (!coin.coingeckoId) return coin;
            const live = data[coin.coingeckoId];
            if (!live || typeof live.usd !== "number" || !Number.isFinite(live.usd)) return coin;
            const chg = typeof live.usd_24h_change === "number" ? Number(live.usd_24h_change.toFixed(2)) : coin.change24h;
            const nextSpark = [...coin.spark7d.slice(0, -1), live.usd];
            return {
              ...coin,
              priceUsd: live.usd,
              change24h: chg,
              marketCapUsd: coin.circulatingSupply > 0 ? live.usd * coin.circulatingSupply : coin.marketCapUsd,
              spark7d: nextSpark,
            };
          })
        );
        setLiveSynced(true);
      })
      .catch(() => {
        // Silent graceful fallback to verified SSR snapshot
      });
    return () => {
      cancelled = true;
    };
  }, [initialCoins]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = coins.filter((c) => {
      const catOk = category === "ALL" || c.categories.includes(category);
      const qOk =
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.symbol.toLowerCase().includes(q) ||
        c.localName[lang].toLowerCase().includes(q);
      return catOk && qOk;
    });
    return [...list].sort((a, b) => {
      const mul = sortDir === "asc" ? 1 : -1;
      return (a[sortBy] - b[sortBy]) * mul;
    });
  }, [coins, category, query, sortBy, sortDir, lang]);

  function toggleSort(key: SortKey) {
    if (sortBy === key) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortBy(key);
      setSortDir(key === "rank" ? "asc" : "desc");
    }
  }

  const convCoin = coins.find((c) => c.slug === convSlug) || coins[0];
  const fiatInfo = FIAT_CURRENCY_META[convFiat];
  const qtyVal = Math.max(0, Number(convQty) || 0);
  const convertedFiat = qtyVal * convCoin.priceUsd * fiatInfo.rate;

  const leftCoin = coins.find((c) => c.slug === cmpA) || coins[0];
  const rightCoin = coins.find((c) => c.slug === cmpB) || coins[1];

  const isZh = lang === "zh";
  const allLabel = isZh ? "全部资产" : lang === "ko" ? "전체" : lang === "hi" ? "सभी" : "All Assets";

  return (
    <div className="space-y-8">
      {/* Top Toolbar: Status + SEO/GEO/AEO X-Ray Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--ap-border)] bg-[var(--ap-surface)] px-4 py-3 text-xs">
        <div className="flex flex-wrap items-center gap-3 text-[var(--ap-ink-muted)]">
          <span className="inline-flex items-center gap-1.5 font-semibold text-[var(--ap-ink)]">
            <Activity className="h-3.5 w-3.5 text-[var(--ap-emerald)]" aria-hidden="true" />
            {liveSynced
              ? isZh
                ? "宏观行情已客户端实时同步 · Anubis 池来自主网 RPC 快照"
                : "Live CoinGecko macro quotes synced · Anubis pools from Chain 6714 RPC"
              : isZh
              ? `SSR 静态直出快照 (${updatedUtc.replace("T", " ").replace("Z", " UTC")})`
              : `SSR Verified Snapshot (${updatedUtc.replace("T", " ").replace("Z", " UTC")})`}
          </span>
        </div>

        <button
          type="button"
          onClick={() => setXray((v) => !v)}
          className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
            xray
              ? "border-[var(--ap-emerald)] bg-[var(--ap-emerald-bg)] text-[var(--ap-emerald)]"
              : "border-[var(--ap-border-strong)] bg-[var(--ap-bg)] text-[var(--ap-ink)] hover:border-[var(--ap-ink)]"
          }`}
        >
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          {isZh
            ? xray
              ? "SEO / GEO / AEO 透视标注：已开启"
              : "开启 SEO / GEO / AEO 透视标注"
            : xray
            ? "SEO / GEO / AEO X-Ray: ON"
            : "Inspect SEO / GEO / AEO Layers"}
        </button>
      </div>

      {xray ? (
        <div className="flex flex-wrap items-center gap-2 rounded-xl border border-[var(--ap-emerald-border)] bg-[var(--ap-emerald-bg)] px-4 py-2.5 text-xs text-[var(--ap-ink)]">
          <span className="font-bold text-[var(--ap-emerald)]">
            {isZh ? "三层优化透视：" : "Architecture X-Ray:"}
          </span>
          <span className="rounded border border-[var(--ap-border-strong)] bg-white px-2 py-0.5 font-semibold">
            SEO · 静态预渲染 + 4语 hreflang + 52 独立币种页
          </span>
          <span className="rounded border border-[var(--ap-emerald-border)] bg-white px-2 py-0.5 font-semibold text-[var(--ap-emerald)]">
            GEO · SSR 事实摘要 + sameAs 合约溯源 + /llms.txt
          </span>
          <span className="rounded border border-[var(--ap-amber-border)] bg-[var(--ap-amber-bg)] px-2 py-0.5 font-semibold text-[var(--ap-amber)]">
            AEO · 零点击换算直答 + 对比矩阵 + FAQPage JSON-LD
          </span>
        </div>
      ) : null}

      {/* Main CoinMarket Table Card */}
      <section className={`ap-card overflow-hidden ${xray ? "ring-2 ring-[var(--ap-ink)]/20" : ""}`}>
        <div className="flex flex-col gap-3 border-b border-[var(--ap-border)] bg-[var(--ap-surface-subtle)] p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-1.5 overflow-x-auto whitespace-nowrap pb-0.5 sm:pb-0">
            {CATEGORIES.map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`cursor-pointer rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                    active
                      ? "border-[var(--ap-ink)] bg-[var(--ap-ink)] text-white"
                      : "border-[var(--ap-border)] bg-[var(--ap-surface)] text-[var(--ap-ink-muted)] hover:text-[var(--ap-ink)]"
                  }`}
                >
                  {cat === "ALL" ? allLabel : cat}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={isZh ? "搜索币种 / 代号 (如 BTC, LGNS, XRP)..." : "Filter coin or ticker (BTC, LGNS, XRP)..."}
              className="w-full rounded-lg border border-[var(--ap-border-strong)] bg-[var(--ap-surface)] px-3 py-1.5 text-xs text-[var(--ap-ink)] sm:w-64"
            />
            {xray ? (
              <span className="shrink-0 rounded border border-[var(--ap-border-strong)] bg-white px-2 py-1 text-xs font-bold">
                SEO Matrix
              </span>
            ) : null}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[740px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[var(--ap-border)] bg-[var(--ap-bg)] text-xs text-[var(--ap-ink-muted)]">
                <th className="cursor-pointer px-4 py-3 font-semibold" onClick={() => toggleSort("rank")}>
                  # {sortBy === "rank" ? (sortDir === "asc" ? "▲" : "▼") : ""}
                </th>
                <th className="px-4 py-3 font-semibold">{isZh ? "资产名称" : "Asset"}</th>
                <th className="cursor-pointer px-4 py-3 text-right font-semibold" onClick={() => toggleSort("priceUsd")}>
                  {isZh ? "价格 (USD)" : "Price (USD)"} {sortBy === "priceUsd" ? (sortDir === "asc" ? "▲" : "▼") : ""}
                </th>
                <th className="cursor-pointer px-4 py-3 text-right font-semibold" onClick={() => toggleSort("change24h")}>
                  24h % {sortBy === "change24h" ? (sortDir === "asc" ? "▲" : "▼") : ""}
                </th>
                <th className="cursor-pointer px-4 py-3 text-right font-semibold" onClick={() => toggleSort("marketCapUsd")}>
                  {isZh ? "市值 / 核心池 TVL" : "Market Cap / TVL"}{" "}
                  {sortBy === "marketCapUsd" ? (sortDir === "asc" ? "▲" : "▼") : ""}
                </th>
                <th className="cursor-pointer px-4 py-3 text-right font-semibold" onClick={() => toggleSort("volume24hUsd")}>
                  {isZh ? "24h 成交 / Gauge" : "24h Vol / APR"}{" "}
                  {sortBy === "volume24hUsd" ? (sortDir === "asc" ? "▲" : "▼") : ""}
                </th>
                <th className="px-4 py-3 text-right font-semibold">{isZh ? "7日趋势" : "7D Trend"}</th>
                <th className="px-4 py-3 text-right font-semibold">{isZh ? "实体页 / 操作" : "Entity / Trade"}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--ap-border)]">
              {filtered.map((coin) => {
                const pos24 = coin.change24h >= 0;
                const pos7 = coin.change7d >= 0;
                return (
                  <tr key={coin.slug} className="hover:bg-[var(--ap-bg)]/70 transition-colors">
                    <td className="font-mono-num px-4 py-3.5 text-xs text-[var(--ap-ink-subtle)]">
                      {coin.rank}
                    </td>
                    <td className="px-4 py-3.5">
                      <Link
                        href={`/${lang}/market/${coin.slug}/`}
                        className="group inline-flex flex-col text-left no-underline"
                      >
                        <span className="flex items-center gap-2 font-semibold text-[var(--ap-ink)] group-hover:text-[var(--ap-emerald)]">
                          <span>{coin.name}</span>
                          <span className="font-mono-num rounded bg-[var(--ap-surface-subtle)] px-1.5 py-0.5 text-xs text-[var(--ap-ink-muted)]">
                            {coin.symbol}
                          </span>
                          {coin.categories.includes("Anubis 6714") ? (
                            <span className="rounded bg-[var(--ap-emerald-bg)] px-1.5 py-0.5 text-[11px] font-semibold text-[var(--ap-emerald)]">
                              6714
                            </span>
                          ) : null}
                        </span>
                        <span className="text-xs text-[var(--ap-ink-subtle)]">
                          {coin.localName[lang]} · {coin.network}
                        </span>
                      </Link>
                    </td>
                    <td className="font-mono-num px-4 py-3.5 text-right font-semibold text-[var(--ap-ink)]">
                      {fmtMarketPrice(coin.priceUsd)}
                    </td>
                    <td className="font-mono-num px-4 py-3.5 text-right text-xs font-semibold">
                      <span
                        className={`rounded px-2 py-0.5 ${
                          pos24
                            ? "bg-[var(--ap-emerald-bg)] text-[var(--ap-emerald)]"
                            : "bg-[var(--ap-danger-bg)] text-[var(--ap-danger)]"
                        }`}
                      >
                        {pos24 ? "+" : ""}
                        {coin.change24h.toFixed(2)}%
                      </span>
                    </td>
                    <td className="font-mono-num px-4 py-3.5 text-right text-xs font-medium text-[var(--ap-ink)]">
                      {fmtCompactUsd(coin.marketCapUsd)}
                    </td>
                    <td className="font-mono-num px-4 py-3.5 text-right text-xs text-[var(--ap-ink-muted)]">
                      {coin.gaugeAprPct ? (
                        <span className="font-semibold text-[var(--ap-emerald)]">
                          APR {coin.gaugeAprPct}%
                        </span>
                      ) : (
                        fmtCompactUsd(coin.volume24hUsd)
                      )}
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <Sparkline data={coin.spark7d} positive={pos7} />
                    </td>
                    <td className="px-4 py-3.5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <Link
                          href={`/${lang}/market/${coin.slug}/`}
                          className="inline-flex items-center gap-1 rounded-lg border border-[var(--ap-border-strong)] bg-[var(--ap-surface)] px-2.5 py-1.5 text-xs font-semibold text-[var(--ap-ink)] no-underline hover:border-[var(--ap-ink)]"
                        >
                          {isZh ? "币种页" : "Entity"}
                          <ArrowRight className="h-3 w-3" />
                        </Link>
                        <a
                          href={coin.executionUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 rounded-lg border border-[var(--ap-emerald-border)] bg-[var(--ap-emerald-bg)] px-2.5 py-1.5 text-xs font-semibold text-[var(--ap-emerald)] no-underline hover:bg-emerald-100"
                        >
                          {isZh ? "去交易" : "Trade"}
                          <ArrowUpRight className="h-3 w-3" />
                        </a>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* AEO Grid: Interactive Converter + Structured Coin Comparison */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Converter (5 cols) */}
        <section
          className={`ap-card flex flex-col justify-between p-5 lg:col-span-5 ${
            xray ? "ring-2 ring-[var(--ap-amber)]/40" : ""
          }`}
        >
          <div>
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display flex items-center gap-2 text-lg font-semibold text-[var(--ap-ink)]">
                <Calculator className="h-4 w-4 text-[var(--ap-emerald)]" />
                {isZh ? "实时汇率换算器 (AEO 直答)" : "Live Crypto-Fiat Converter"}
              </h2>
              {xray ? (
                <span className="rounded border border-[var(--ap-amber-border)] bg-[var(--ap-amber-bg)] px-2 py-0.5 text-xs font-bold text-[var(--ap-amber)]">
                  AEO
                </span>
              ) : null}
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-[var(--ap-ink-muted)]">
                  {isZh ? "数量" : "Quantity"}
                </label>
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={convQty}
                  onChange={(e) => setConvQty(e.target.value)}
                  className="font-mono-num w-full rounded-lg border border-[var(--ap-border-strong)] bg-[var(--ap-bg)] px-3 py-2 text-sm font-semibold text-[var(--ap-ink)]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-[var(--ap-ink-muted)]">
                  {isZh ? "加密货币" : "Asset"}
                </label>
                <select
                  value={convSlug}
                  onChange={(e) => setConvSlug(e.target.value)}
                  className="w-full rounded-lg border border-[var(--ap-border-strong)] bg-[var(--ap-bg)] px-3 py-2 text-sm font-semibold text-[var(--ap-ink)]"
                >
                  {coins.map((c) => (
                    <option key={c.slug} value={c.slug}>
                      {c.symbol} · {c.localName[lang]}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1.5">
                {(["USD", "CNY", "EUR", "KRW", "INR", "HKD", "JPY"] as FiatCode[]).map((code) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => setConvFiat(code)}
                    className={`cursor-pointer rounded-md border px-2 py-1 text-xs font-semibold ${
                      convFiat === code
                        ? "border-[var(--ap-ink)] bg-[var(--ap-ink)] text-white"
                        : "border-[var(--ap-border)] bg-[var(--ap-surface)] text-[var(--ap-ink-muted)]"
                    }`}
                  >
                    {code}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-4 rounded-xl border border-[var(--ap-emerald-border)] bg-[var(--ap-emerald-bg)] p-4">
              <div className="text-xs font-semibold text-[var(--ap-emerald)]">
                {isZh ? "实时换算直答" : "Direct Conversion Answer"}
              </div>
              <div className="font-mono-num mt-1 text-2xl font-bold text-[var(--ap-ink)]">
                {fiatInfo.symbol}
                {convertedFiat.toLocaleString("en-US", {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: convertedFiat < 1 ? 4 : 2,
                })}{" "}
                <span className="text-sm font-semibold text-[var(--ap-ink-muted)]">{convFiat}</span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-[var(--ap-ink-muted)]">
                {isZh
                  ? `${qtyVal} ${convCoin.symbol} ≈ ${fiatInfo.symbol}${convertedFiat.toLocaleString("en-US", { maximumFractionDigits: 2 })} ${fiatInfo.label.zh}（单价 ${fmtMarketPrice(convCoin.priceUsd)} USD）`
                  : `${qtyVal} ${convCoin.symbol} ≈ ${fiatInfo.symbol}${convertedFiat.toLocaleString("en-US", { maximumFractionDigits: 2 })} ${convFiat} at ${fmtMarketPrice(convCoin.priceUsd)} per unit.`}
              </p>
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between border-t border-[var(--ap-border)] pt-3 text-xs">
            <span className="text-[var(--ap-ink-subtle)]">
              {isZh ? "完整实体参数与 FAQ：" : "Full entity profile & FAQ:"}
            </span>
            <Link
              href={`/${lang}/market/${convCoin.slug}/`}
              className="inline-flex items-center gap-1 font-semibold text-[var(--ap-emerald)] no-underline hover:underline"
            >
              /{lang}/market/{convCoin.slug}/
              <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
        </section>

        {/* Coin vs Coin Structured Comparison (7 cols) */}
        <section
          className={`ap-card p-5 lg:col-span-7 ${
            xray ? "ring-2 ring-[var(--ap-emerald)]/40" : ""
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display flex items-center gap-2 text-lg font-semibold text-[var(--ap-ink)]">
              <Layers className="h-4 w-4 text-[var(--ap-emerald)]" />
              {isZh ? "结构化币种对比矩阵 (GEO / AEO)" : "Structured Asset Comparison Matrix"}
            </h2>
            <div className="flex items-center gap-2 text-xs">
              <select
                value={cmpA}
                onChange={(e) => setCmpA(e.target.value)}
                aria-label="Compare coin A"
                className="rounded-lg border border-[var(--ap-border-strong)] bg-[var(--ap-bg)] px-2.5 py-1.5 font-semibold text-[var(--ap-ink)]"
              >
                {coins.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.symbol}
                  </option>
                ))}
              </select>
              <span className="font-bold text-[var(--ap-ink-subtle)]">VS</span>
              <select
                value={cmpB}
                onChange={(e) => setCmpB(e.target.value)}
                aria-label="Compare coin B"
                className="rounded-lg border border-[var(--ap-border-strong)] bg-[var(--ap-bg)] px-2.5 py-1.5 font-semibold text-[var(--ap-ink)]"
              >
                {coins.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.symbol}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-[var(--ap-border)] bg-[var(--ap-surface-subtle)] text-[var(--ap-ink-muted)]">
                  <th className="px-3 py-2 text-left font-semibold">{isZh ? "对比指标" : "Metric"}</th>
                  <th className="px-3 py-2 text-right font-semibold">
                    {leftCoin.name} ({leftCoin.symbol})
                  </th>
                  <th className="px-3 py-2 text-right font-semibold">
                    {rightCoin.name} ({rightCoin.symbol})
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--ap-border)] font-mono-num">
                <tr>
                  <td className="px-3 py-2 font-sans text-[var(--ap-ink-muted)]">
                    {isZh ? "当前价格" : "Spot Price"}
                  </td>
                  <td className="px-3 py-2 text-right font-semibold">{fmtMarketPrice(leftCoin.priceUsd)}</td>
                  <td className="px-3 py-2 text-right font-semibold">{fmtMarketPrice(rightCoin.priceUsd)}</td>
                </tr>
                <tr>
                  <td className="px-3 py-2 font-sans text-[var(--ap-ink-muted)]">
                    {isZh ? "市值 / 核心 TVL" : "Market Cap / TVL"}
                  </td>
                  <td className="px-3 py-2 text-right font-semibold">{fmtCompactUsd(leftCoin.marketCapUsd)}</td>
                  <td className="px-3 py-2 text-right font-semibold">{fmtCompactUsd(rightCoin.marketCapUsd)}</td>
                </tr>
                <tr>
                  <td className="px-3 py-2 font-sans text-[var(--ap-ink-muted)]">
                    {isZh ? "24h 涨跌幅" : "24h Change"}
                  </td>
                  <td className={`px-3 py-2 text-right font-semibold ${leftCoin.change24h >= 0 ? "text-[var(--ap-emerald)]" : "text-[var(--ap-danger)]"}`}>
                    {leftCoin.change24h >= 0 ? "+" : ""}
                    {leftCoin.change24h.toFixed(2)}%
                  </td>
                  <td className={`px-3 py-2 text-right font-semibold ${rightCoin.change24h >= 0 ? "text-[var(--ap-emerald)]" : "text-[var(--ap-danger)]"}`}>
                    {rightCoin.change24h >= 0 ? "+" : ""}
                    {rightCoin.change24h.toFixed(2)}%
                  </td>
                </tr>
                <tr>
                  <td className="px-3 py-2 font-sans text-[var(--ap-ink-muted)]">
                    {isZh ? "最大供应量" : "Max Supply"}
                  </td>
                  <td className="px-3 py-2 text-right">{fmtSupplyShort(leftCoin.maxSupply, leftCoin.symbol)}</td>
                  <td className="px-3 py-2 text-right">{fmtSupplyShort(rightCoin.maxSupply, rightCoin.symbol)}</td>
                </tr>
                <tr>
                  <td className="px-3 py-2 font-sans text-[var(--ap-ink-muted)]">
                    {isZh ? "底层网络 / 共识" : "Network / Consensus"}
                  </td>
                  <td className="px-3 py-2 text-right font-sans text-xs">{leftCoin.network}</td>
                  <td className="px-3 py-2 text-right font-sans text-xs">{rightCoin.network}</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="mt-4 flex items-start gap-2 rounded-lg border border-[var(--ap-border)] bg-[var(--ap-bg)] p-3 text-xs leading-relaxed text-[var(--ap-ink-muted)]">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--ap-emerald)]" aria-hidden="true" />
            <span>
              {isZh
                ? `${leftCoin.symbol} 与 ${rightCoin.symbol} 规模比约为 ${(leftCoin.marketCapUsd / Math.max(1, rightCoin.marketCapUsd)).toFixed(2)}x。所有指标同步暴露于 JSON-LD Dataset 与 /llms.txt，便于搜索与大模型直接引用。`
                : `${leftCoin.symbol} vs ${rightCoin.symbol} cap/TVL ratio is ${(leftCoin.marketCapUsd / Math.max(1, rightCoin.marketCapUsd)).toFixed(2)}x. Structured values are synchronized across JSON-LD Dataset and /llms.txt for AI citation.`}
            </span>
          </div>
        </section>
      </div>

      {/* GEO Methodology & Trust Banner */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--ap-border)] bg-[var(--ap-surface)] px-5 py-4 text-xs text-[var(--ap-ink-muted)]">
        <span className="inline-flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 shrink-0 text-[var(--ap-emerald)]" aria-hidden="true" />
          {isZh
            ? "透明口径声明：Anubis 6714 池价与 TVL 直连公链 RPC 合约储备；主流加密资产结合静态基准与 CoinGecko 公开行情，不托管资金、不构成投资建议。"
            : "Methodology: Anubis Chain (6714) pool prices & TVL are queried directly from on-chain RPC reserves; macro benchmarks combine verified SSR snapshots with public CoinGecko feeds. Informational only."}
        </span>
        <div className="flex items-center gap-3 font-mono-num">
          <a href="/llms.txt" className="text-[var(--ap-emerald)] no-underline hover:underline">
            /llms.txt
          </a>
          <a href="/aeo-answers.json" className="text-[var(--ap-emerald)] no-underline hover:underline">
            /aeo-answers.json
          </a>
          <a href="/sitemap.xml" className="text-[var(--ap-emerald)] no-underline hover:underline">
            /sitemap.xml
          </a>
        </div>
      </div>
    </div>
  );
}
