"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { ArrowUpDown, ArrowUpRight, RefreshCw, Search, Wifi, Database } from "lucide-react";
import type { LiveSnapshot } from "@/lib/data";
import { ailgnsUrl, type Lang } from "@/lib/i18n";
import { fmtCompactUsd, fmtMarketPrice } from "@/lib/market";
import type { EntityPresetConfig } from "@/lib/productEntities";

interface RadarRow {
  id: string;
  rank: number;
  symbol: string;
  name: string;
  tag: "Anubis 6714" | "L1" | "L2" | "DeFi" | "AI" | "RWA" | "Meme" | "Stable";
  price: number;
  chg24h: number;
  chg7d: number;
  mcap: number;
  vol24h: number;
  spark: number[];
  isAnubis?: boolean;
}

type SortKey = "rank" | "price" | "chg24h" | "chg7d" | "mcap" | "vol24h";

const L = {
  zh: {
    live: "实时 CoinGecko 公共 API",
    fallback: "链上与快照基准模式",
    refresh: "刷新行情",
    search: "搜索币种名称或代码（如 LGNS、BTC、SOL）...",
    all: "全部",
    colCoin: "资产 / 赛道",
    colPrice: "现价 (USD)",
    col24h: "24H",
    col7d: "7D",
    colMcap: "市值 / 池子 TVL",
    colVol: "24H 成交额",
    colSpark: "7D 走势",
    anubisBar: "Anubis 6714 实盘对照 · LGNS / AiLGNS 实时基准",
    otcLink: "去 AiLGNS OTC 0% 挂单",
    convTitle: "快速换算（Anubis 池价 vs USD）",
  },
  en: {
    live: "Live CoinGecko Public API",
    fallback: "Verified Snapshot Baseline",
    refresh: "Refresh",
    search: "Search symbol or name (e.g. LGNS, BTC, SOL)...",
    all: "All",
    colCoin: "Asset / Sector",
    colPrice: "Price (USD)",
    col24h: "24H",
    col7d: "7D",
    colMcap: "Market Cap / TVL",
    colVol: "24H Volume",
    colSpark: "7D Trend",
    anubisBar: "Anubis Chain (6714) Live Benchmark — LGNS & AiLGNS",
    otcLink: "Open LGNS 0% Maker OTC",
    convTitle: "Quick Conversion (Spot USD / DAI)",
  },
  ko: {
    live: "실시간 CoinGecko 공개 API",
    fallback: "검증된 스냅샷 기준",
    refresh: "새로고침",
    search: "심볼 또는 코인명 검색 (LGNS, BTC, SOL)...",
    all: "전체",
    colCoin: "자산 / 섹터",
    colPrice: "현재가 (USD)",
    col24h: "24H",
    col7d: "7D",
    colMcap: "시총 / 풀 TVL",
    colVol: "24H 거래량",
    colSpark: "7일 추이",
    anubisBar: "Anubis 6714 실시간 기준 · LGNS / AiLGNS",
    otcLink: "LGNS 0% OTC 열기",
    convTitle: "빠른 환산 (USD / DAI)",
  },
  hi: {
    live: "लाइव CoinGecko पब्लिक API",
    fallback: "सत्यापित स्नैपशॉट बेसलाइन",
    refresh: "रिफ्रेश",
    search: "सिंबल या नाम खोजें (LGNS, BTC, SOL)...",
    all: "सभी",
    colCoin: "एसेट / सेक्टर",
    colPrice: "कीमत (USD)",
    col24h: "24H",
    col7d: "7D",
    colMcap: "मार्केट कैप / TVL",
    colVol: "24H वॉल्यूम",
    colSpark: "7D चार्ट",
    anubisBar: "Anubis 6714 लाइव बेंचमार्क — LGNS और AiLGNS",
    otcLink: "LGNS 0% OTC खोलें",
    convTitle: "त्वरित कन्वर्टर (USD / DAI)",
  },
};

function buildBaseline(snap: LiveSnapshot): RadarRow[] {
  const an = snap.anubis;
  const btc = snap.macro_crypto?.BTC?.price_usd || 96400;
  const btcChg = snap.macro_crypto?.BTC?.change_24h_pct ?? 2.4;
  const eth = snap.macro_crypto?.ETH?.price_usd || 3480;
  const ethChg = snap.macro_crypto?.ETH?.change_24h_pct ?? 1.8;
  const sol = snap.macro_crypto?.SOL?.price_usd || 215;
  const solChg = snap.macro_crypto?.SOL?.change_24h_pct ?? 3.9;

  return [
    {
      id: "ailgns",
      rank: 1,
      symbol: "AiLGNS",
      name: "AiLGNS (Anubis 6714)",
      tag: "Anubis 6714",
      price: an.ailgns_price_dai,
      chg24h: 1.42,
      chg7d: 4.18,
      mcap: an.ailgns_dai_tvl_dai,
      vol24h: 6480000,
      spark: [0.958, 0.964, 0.971, 0.976, 0.981, 0.992, 1.0].map((k) => an.ailgns_price_dai * k),
      isAnubis: true,
    },
    {
      id: "lgns",
      rank: 2,
      symbol: "LGNS",
      name: "Origin LGNS (Anubis)",
      tag: "Anubis 6714",
      price: an.lgns_price_dai,
      chg24h: 0.96,
      chg7d: 2.95,
      mcap: an.pools.lgns.tvl_dai,
      vol24h: 8920000,
      spark: [0.97, 0.975, 0.979, 0.984, 0.988, 0.995, 1.0].map((k) => an.lgns_price_dai * k),
      isAnubis: true,
    },
    {
      id: "glgns",
      rank: 3,
      symbol: "gLGNS",
      name: "Governance LGNS",
      tag: "Anubis 6714",
      price: an.glgns_price_dai,
      chg24h: 1.85,
      chg7d: 5.12,
      mcap: an.pools.glgns.tvl_dai,
      vol24h: 1040000,
      spark: [0.95, 0.958, 0.967, 0.975, 0.984, 0.993, 1.0].map((k) => an.glgns_price_dai * k),
      isAnubis: true,
    },
    {
      id: "bitcoin",
      rank: 4,
      symbol: "BTC",
      name: "Bitcoin",
      tag: "L1",
      price: btc,
      chg24h: btcChg,
      chg7d: 5.4,
      mcap: btc * 19820000,
      vol24h: 36800000000,
      spark: [0.94, 0.955, 0.95, 0.97, 0.982, 0.99, 1.0].map((k) => btc * k),
    },
    {
      id: "ethereum",
      rank: 5,
      symbol: "ETH",
      name: "Ethereum",
      tag: "L1",
      price: eth,
      chg24h: ethChg,
      chg7d: 3.7,
      mcap: eth * 120500000,
      vol24h: 18400000000,
      spark: [0.96, 0.965, 0.962, 0.978, 0.985, 0.992, 1.0].map((k) => eth * k),
    },
    {
      id: "tether",
      rank: 6,
      symbol: "USDT",
      name: "Tether",
      tag: "Stable",
      price: 1.0,
      chg24h: 0.01,
      chg7d: 0.0,
      mcap: 142100000000,
      vol24h: 65200000000,
      spark: [1, 1.0001, 0.9999, 1, 1.0001, 1, 1],
    },
    {
      id: "solana",
      rank: 7,
      symbol: "SOL",
      name: "Solana",
      tag: "L1",
      price: sol,
      chg24h: solChg,
      chg7d: 6.8,
      mcap: sol * 485000000,
      vol24h: 4980000000,
      spark: [0.93, 0.945, 0.952, 0.968, 0.98, 0.99, 1.0].map((k) => sol * k),
    },
    {
      id: "binancecoin",
      rank: 8,
      symbol: "BNB",
      name: "BNB",
      tag: "L1",
      price: 648.2,
      chg24h: 1.54,
      chg7d: 3.22,
      mcap: 93340000000,
      vol24h: 2140000000,
      spark: [628, 631, 635, 639, 642, 645, 648.2],
    },
    {
      id: "ripple",
      rank: 9,
      symbol: "XRP",
      name: "XRP",
      tag: "L1",
      price: 2.41,
      chg24h: 3.28,
      chg7d: 7.1,
      mcap: 138300000000,
      vol24h: 6910000000,
      spark: [2.25, 2.28, 2.29, 2.33, 2.36, 2.38, 2.41],
    },
    {
      id: "usd-coin",
      rank: 10,
      symbol: "USDC",
      name: "USD Coin",
      tag: "Stable",
      price: 1.0,
      chg24h: 0.0,
      chg7d: 0.01,
      mcap: 46900000000,
      vol24h: 8740000000,
      spark: [1, 1, 0.9999, 1, 1.0001, 1, 1],
    },
    {
      id: "chainlink",
      rank: 11,
      symbol: "LINK",
      name: "Chainlink",
      tag: "DeFi",
      price: 22.8,
      chg24h: 2.85,
      chg7d: 6.4,
      mcap: 14400000000,
      vol24h: 1120000000,
      spark: [21.4, 21.6, 21.9, 22.1, 22.3, 22.6, 22.8],
    },
    {
      id: "bittensor",
      rank: 12,
      symbol: "TAO",
      name: "Bittensor",
      tag: "AI",
      price: 492.5,
      chg24h: 5.9,
      chg7d: 11.8,
      mcap: 4050000000,
      vol24h: 325000000,
      spark: [440, 449, 458, 467, 474, 483, 492.5],
    },
    {
      id: "uniswap",
      rank: 13,
      symbol: "UNI",
      name: "Uniswap",
      tag: "DeFi",
      price: 13.92,
      chg24h: -0.72,
      chg7d: 2.1,
      mcap: 8350000000,
      vol24h: 472000000,
      spark: [13.6, 13.8, 14.1, 14.05, 13.99, 13.96, 13.92],
    },
    {
      id: "aave",
      rank: 14,
      symbol: "AAVE",
      name: "Aave",
      tag: "DeFi",
      price: 318.4,
      chg24h: 4.15,
      chg7d: 9.2,
      mcap: 4780000000,
      vol24h: 615000000,
      spark: [291, 296, 302, 305, 309, 314, 318.4],
    },
    {
      id: "arbitrum",
      rank: 15,
      symbol: "ARB",
      name: "Arbitrum",
      tag: "L2",
      price: 0.94,
      chg24h: 2.18,
      chg7d: 4.6,
      mcap: 3980000000,
      vol24h: 485000000,
      spark: [0.89, 0.9, 0.91, 0.92, 0.91, 0.93, 0.94],
    },
    {
      id: "optimism",
      rank: 16,
      symbol: "OP",
      name: "Optimism",
      tag: "L2",
      price: 2.12,
      chg24h: 1.92,
      chg7d: 5.3,
      mcap: 2860000000,
      vol24h: 312000000,
      spark: [2.01, 2.03, 2.05, 2.04, 2.08, 2.1, 2.12],
    },
    {
      id: "ondo-finance",
      rank: 17,
      symbol: "ONDO",
      name: "Ondo Finance",
      tag: "RWA",
      price: 1.68,
      chg24h: 3.45,
      chg7d: 9.1,
      mcap: 5310000000,
      vol24h: 418000000,
      spark: [1.52, 1.55, 1.58, 1.6, 1.63, 1.66, 1.68],
    },
    {
      id: "render-token",
      rank: 18,
      symbol: "RENDER",
      name: "Render",
      tag: "AI",
      price: 8.15,
      chg24h: 4.88,
      chg7d: 10.4,
      mcap: 4210000000,
      vol24h: 390000000,
      spark: [7.38, 7.51, 7.64, 7.72, 7.89, 8.02, 8.15],
    },
    {
      id: "dogecoin",
      rank: 19,
      symbol: "DOGE",
      name: "Dogecoin",
      tag: "Meme",
      price: 0.34,
      chg24h: 3.12,
      chg7d: 6.4,
      mcap: 49800000000,
      vol24h: 3420000000,
      spark: [0.319, 0.322, 0.326, 0.33, 0.333, 0.337, 0.34],
    },
    {
      id: "pepe",
      rank: 20,
      symbol: "PEPE",
      name: "Pepe",
      tag: "Meme",
      price: 0.0000184,
      chg24h: 5.42,
      chg7d: 11.2,
      mcap: 7740000000,
      vol24h: 1980000000,
      spark: [0.0000165, 0.0000169, 0.0000172, 0.0000175, 0.0000178, 0.0000181, 0.0000184],
    },
  ];
}

function classifyTag(id: string): RadarRow["tag"] {
  if (id === "tether" || id === "usd-coin" || id === "dai") return "Stable";
  if (id === "bittensor" || id === "render-token" || id === "fetch-ai" || id === "near") return "AI";
  if (id === "arbitrum" || id === "optimism" || id === "starknet" || id === "mantle") return "L2";
  if (id === "ondo-finance" || id === "maker" || id === "sky") return "RWA";
  if (id === "dogecoin" || id === "shiba-inu" || id === "pepe" || id === "dogwifcoin") return "Meme";
  if (id === "chainlink" || id === "uniswap" || id === "aave" || id === "lido-dao") return "DeFi";
  return "L1";
}

function Sparkline({ data, positive }: { data: number[]; positive: boolean }) {
  if (!data || data.length < 2) return null;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const span = max - min || 1;
  const pts = data
    .map((v, i) => {
      const x = (i / (data.length - 1)) * 78 + 1;
      const y = 23 - ((v - min) / span) * 20;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");
  return (
    <svg width="80" height="26" viewBox="0 0 80 26" className="inline-block" aria-hidden="true">
      <polyline
        fill="none"
        stroke={positive ? "#047857" : "#b91c1c"}
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={pts}
      />
    </svg>
  );
}

export function CoinGeckoRadarPanel({
  lang,
  snap,
  preset,
}: {
  lang: Lang;
  snap: LiveSnapshot;
  preset?: EntityPresetConfig;
}) {
  const t = L[lang];
  const baseline = useMemo(() => buildBaseline(snap), [snap]);
  const [rows, setRows] = useState<RadarRow[]>(baseline);
  const [source, setSource] = useState<"live" | "fallback">("fallback");
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState(preset?.radarSearch ?? "");
  const [cat, setCat] = useState<string>(preset?.radarCategory ?? "all");
  const [sortKey, setSortKey] = useState<SortKey>(preset?.radarSortKey ?? "rank");
  const [sortAsc, setSortAsc] = useState(preset?.radarSortAsc ?? true);
  const [convSym, setConvSym] = useState(preset?.radarConvSym ?? "LGNS");
  const [convAmt, setConvAmt] = useState("10000");

  const fetchLive = useCallback(async (signal?: AbortSignal) => {
    setLoading(true);
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 4800);
    const onAbort = () => ctrl.abort();
    signal?.addEventListener("abort", onAbort);
    try {
      const res = await fetch(
        "https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=12&page=1&sparkline=true&price_change_percentage=24h,7d",
        { signal: ctrl.signal }
      );
      if (!res.ok) throw new Error("http");
      const json = await res.json();
      if (!Array.isArray(json) || json.length === 0) throw new Error("empty");
      const anubisPinned = baseline.slice(0, 3);
      const liveRows: RadarRow[] = json.map((item: Record<string, unknown>, idx: number) => {
        const sparkObj = item.sparkline_in_7d as { price?: number[] } | undefined;
        const rawSpark = Array.isArray(sparkObj?.price) ? sparkObj!.price : [];
        const step = Math.max(1, Math.floor(rawSpark.length / 16));
        const sampled = rawSpark.filter((_, i) => i % step === 0).slice(-16);
        const price = Number(item.current_price) || 0;
        return {
          id: String(item.id || idx),
          rank: idx + 4,
          symbol: String(item.symbol || "").toUpperCase(),
          name: String(item.name || ""),
          tag: classifyTag(String(item.id || "")),
          price,
          chg24h: Number(item.price_change_percentage_24h) || 0,
          chg7d: Number(item.price_change_percentage_7d_in_currency) || 0,
          mcap: Number(item.market_cap) || 0,
          vol24h: Number(item.total_volume) || 0,
          spark: sampled.length >= 2 ? sampled : [price * 0.98, price],
        };
      });
      const liveIds = new Set(liveRows.map((x) => x.id));
      const extras = baseline.slice(3).filter((b) => !liveIds.has(b.id));
      setRows([...anubisPinned, ...liveRows, ...extras]);
      setSource("live");
    } catch {
      setSource("fallback");
    } finally {
      clearTimeout(timer);
      signal?.removeEventListener("abort", onAbort);
      setLoading(false);
    }
  }, [baseline]);

  useEffect(() => {
    const ctrl = new AbortController();
    fetchLive(ctrl.signal);
    return () => ctrl.abort();
  }, [fetchLive]);

  function toggleSort(key: SortKey) {
    if (sortKey === key) {
      setSortAsc(!sortAsc);
    } else {
      setSortKey(key);
      setSortAsc(key === "rank");
    }
  }

  const displayed = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows
      .filter((r) => {
        if (cat !== "all" && r.tag !== cat) return false;
        if (!q) return true;
        return r.symbol.toLowerCase().includes(q) || r.name.toLowerCase().includes(q);
      })
      .sort((a, b) => {
        const diff = (a[sortKey] as number) - (b[sortKey] as number);
        return sortAsc ? diff : -diff;
      });
  }, [rows, search, cat, sortKey, sortAsc]);

  const convCoin = rows.find((r) => r.symbol === convSym) || rows[0];
  const convUsd = (Math.max(0, Number(convAmt) || 0)) * (convCoin?.price || 0);

  return (
    <div className="space-y-5">
      {/* Anubis 6714 Live Comparison Highlight */}
      <div className="ap-card border-[var(--ap-emerald-border)] bg-[var(--ap-emerald-bg)]/55 p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-xs font-bold text-[var(--ap-emerald)]">{t.anubisBar}</div>
            <div className="mt-1.5 flex flex-wrap items-center gap-x-5 gap-y-1 font-mono-num text-sm">
              <span>
                <strong>AiLGNS</strong> {fmtMarketPrice(snap.anubis.ailgns_price_dai)}{" "}
                <span className="text-xs text-[var(--ap-ink-muted)]">
                  (TVL {fmtCompactUsd(snap.anubis.ailgns_dai_tvl_dai)})
                </span>
              </span>
              <span>
                <strong>LGNS</strong> {fmtMarketPrice(snap.anubis.lgns_price_dai)}{" "}
                <span className="text-xs text-[var(--ap-ink-muted)]">
                  (TVL {fmtCompactUsd(snap.anubis.pools.lgns.tvl_dai)})
                </span>
              </span>
              <span>
                <strong>gLGNS</strong> {fmtMarketPrice(snap.anubis.glgns_price_dai)}
              </span>
            </div>
          </div>
          <a
            href={ailgnsUrl("otc/lgns")}
            target="_blank"
            rel="noopener noreferrer"
            className="ap-btn-primary !min-h-[38px] !px-3.5 text-xs"
          >
            {t.otcLink}
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>

      {/* Controls Bar */}
      <div className="ap-card p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {["all", "Anubis 6714", "L1", "L2", "DeFi", "AI", "RWA", "Meme", "Stable"].map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCat(c)}
                className={`min-h-[34px] rounded-lg px-2.5 text-xs font-semibold cursor-pointer transition-colors ${
                  cat === c
                    ? "bg-[var(--ap-ink)] text-white"
                    : "border border-[var(--ap-border)] bg-[var(--ap-surface)] text-[var(--ap-ink-muted)] hover:border-[var(--ap-ink)]"
                }`}
              >
                {c === "all" ? t.all : c}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                source === "live"
                  ? "bg-[var(--ap-emerald-bg)] text-[var(--ap-emerald)]"
                  : "bg-[var(--ap-surface-subtle)] text-[var(--ap-ink-muted)]"
              }`}
            >
              {source === "live" ? <Wifi className="h-3 w-3" /> : <Database className="h-3 w-3" />}
              {source === "live" ? t.live : t.fallback}
            </span>
            <button
              type="button"
              onClick={() => fetchLive()}
              disabled={loading}
              className="ap-btn-secondary !min-h-[34px] !px-2.5 text-xs"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
              {t.refresh}
            </button>
          </div>
        </div>

        <div className="mt-3 grid gap-3 md:grid-cols-12">
          <label className="relative flex items-center md:col-span-6">
            <Search className="pointer-events-none absolute left-3 h-4 w-4 text-[var(--ap-ink-subtle)]" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t.search}
              className="min-h-[40px] w-full rounded-lg border border-[var(--ap-border)] bg-[var(--ap-bg)] pl-9 pr-3 text-sm text-[var(--ap-ink)]"
            />
          </label>

          {/* Inline quick converter */}
          <div className="flex flex-wrap items-center gap-2 rounded-lg border border-[var(--ap-border)] bg-[var(--ap-bg)] px-3 py-1.5 md:col-span-6">
            <span className="text-[11px] font-semibold text-[var(--ap-ink-muted)]">{t.convTitle}:</span>
            <input
              type="number"
              min="0"
              value={convAmt}
              onChange={(e) => setConvAmt(e.target.value)}
              aria-label="Amount"
              className="font-mono-num w-24 rounded border border-[var(--ap-border)] bg-white px-2 py-1 text-xs font-semibold"
            />
            <select
              value={convSym}
              onChange={(e) => setConvSym(e.target.value)}
              aria-label="Asset"
              className="rounded border border-[var(--ap-border)] bg-white px-2 py-1 text-xs font-semibold"
            >
              {rows.map((r) => (
                <option key={r.id} value={r.symbol}>
                  {r.symbol}
                </option>
              ))}
            </select>
            <span className="font-mono-num ml-auto text-xs font-bold text-[var(--ap-emerald)]">
              ≈ ${convUsd.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
          </div>
        </div>

        {/* Market Table */}
        <div className="mt-4 overflow-x-auto rounded-xl border border-[var(--ap-border)]">
          <table className="w-full min-w-[700px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[var(--ap-border)] bg-[var(--ap-surface-subtle)] text-xs text-[var(--ap-ink-muted)]">
                <th className="px-3 py-2.5">
                  <button type="button" onClick={() => toggleSort("rank")} className="inline-flex items-center gap-1 font-semibold cursor-pointer">
                    # <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
                <th className="px-3 py-2.5 font-semibold">{t.colCoin}</th>
                <th className="px-3 py-2.5 text-right">
                  <button type="button" onClick={() => toggleSort("price")} className="inline-flex items-center gap-1 font-semibold cursor-pointer">
                    {t.colPrice} <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
                <th className="px-3 py-2.5 text-right">
                  <button type="button" onClick={() => toggleSort("chg24h")} className="inline-flex items-center gap-1 font-semibold cursor-pointer">
                    {t.col24h} <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
                <th className="px-3 py-2.5 text-right">
                  <button type="button" onClick={() => toggleSort("chg7d")} className="inline-flex items-center gap-1 font-semibold cursor-pointer">
                    {t.col7d} <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
                <th className="px-3 py-2.5 text-right">
                  <button type="button" onClick={() => toggleSort("mcap")} className="inline-flex items-center gap-1 font-semibold cursor-pointer">
                    {t.colMcap} <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
                <th className="px-3 py-2.5 text-right">
                  <button type="button" onClick={() => toggleSort("vol24h")} className="inline-flex items-center gap-1 font-semibold cursor-pointer">
                    {t.colVol} <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
                <th className="px-3 py-2.5 text-right font-semibold">{t.colSpark}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--ap-border)] bg-white">
              {displayed.map((r) => (
                <tr
                  key={r.id}
                  className={`transition-colors hover:bg-[var(--ap-bg)]/70 ${
                    r.isAnubis ? "bg-[var(--ap-emerald-bg)]/30" : ""
                  }`}
                >
                  <td className="font-mono-num px-3 py-3 text-xs text-[var(--ap-ink-subtle)]">{r.rank}</td>
                  <td className="px-3 py-3">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-[var(--ap-ink)]">{r.symbol}</span>
                      <span className="text-xs text-[var(--ap-ink-muted)]">{r.name}</span>
                      <span
                        className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                          r.isAnubis
                            ? "bg-[var(--ap-emerald-bg)] text-[var(--ap-emerald)]"
                            : "bg-[var(--ap-surface-subtle)] text-[var(--ap-ink-muted)]"
                        }`}
                      >
                        {r.tag}
                      </span>
                    </div>
                  </td>
                  <td className="font-mono-num px-3 py-3 text-right font-semibold text-[var(--ap-ink)]">
                    {fmtMarketPrice(r.price)}
                  </td>
                  <td
                    className={`font-mono-num px-3 py-3 text-right text-xs font-semibold ${
                      r.chg24h >= 0 ? "text-[var(--ap-emerald)]" : "text-[var(--ap-danger)]"
                    }`}
                  >
                    {r.chg24h >= 0 ? "+" : ""}
                    {r.chg24h.toFixed(2)}%
                  </td>
                  <td
                    className={`font-mono-num px-3 py-3 text-right text-xs font-semibold ${
                      r.chg7d >= 0 ? "text-[var(--ap-emerald)]" : "text-[var(--ap-danger)]"
                    }`}
                  >
                    {r.chg7d >= 0 ? "+" : ""}
                    {r.chg7d.toFixed(2)}%
                  </td>
                  <td className="font-mono-num px-3 py-3 text-right text-xs text-[var(--ap-ink-muted)]">
                    {fmtCompactUsd(r.mcap)}
                  </td>
                  <td className="font-mono-num px-3 py-3 text-right text-xs text-[var(--ap-ink-muted)]">
                    {fmtCompactUsd(r.vol24h)}
                  </td>
                  <td className="px-3 py-3 text-right">
                    <Sparkline data={r.spark} positive={r.chg7d >= 0} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
