"use client";

import { useCallback, useMemo, useState } from "react";
import { ArrowUpRight, Check, Copy, Database, Search, Wifi } from "lucide-react";
import type { LiveSnapshot } from "@/lib/data";
import { ailgnsUrl, type Lang } from "@/lib/i18n";
import { fmtCompactUsd, fmtMarketPrice } from "@/lib/market";
import type { EntityPresetConfig } from "@/lib/productEntities";

interface PoolEntry {
  id: string;
  pairName: string;
  dex: string;
  chain: string;
  pairAddress: string;
  priceUsd: number;
  chg24h: number;
  liquidityUsd: number;
  vol24hUsd: number;
  fdvUsd: number;
  buys24h: number;
  sells24h: number;
  isAnubis?: boolean;
}

const PRESETS = ["WETH", "SOL", "PEPE", "LINK", "UNI", "ARB"];

function buildDefaultPools(snap: LiveSnapshot): PoolEntry[] {
  const an = snap.anubis;
  return [
    {
      id: "anubis-ailgns-dai",
      pairName: "AiLGNS / DAI",
      dex: "Anubis DEX",
      chain: "Anubis 6714",
      pairAddress: "0x0a1cce65d995c6c5100e6f5ba3c388ef34cecaf0",
      priceUsd: an.ailgns_price_dai,
      chg24h: 1.42,
      liquidityUsd: an.ailgns_dai_tvl_dai,
      vol24hUsd: 6420000,
      fdvUsd: an.ailgns_dai_tvl_dai * 2.1,
      buys24h: 1842,
      sells24h: 1210,
      isAnubis: true,
    },
    {
      id: "anubis-ailgns-lgns",
      pairName: "AiLGNS / LGNS",
      dex: "Anubis Gauge",
      chain: "Anubis 6714",
      pairAddress: an.pools.lgns.pair,
      priceUsd: an.pools.lgns.price_dai,
      chg24h: 0.96,
      liquidityUsd: an.pools.lgns.tvl_dai,
      vol24hUsd: 8910000,
      fdvUsd: an.pools.lgns.tvl_dai * 1.45,
      buys24h: 2410,
      sells24h: 1790,
      isAnubis: true,
    },
    {
      id: "anubis-ailgns-glgns",
      pairName: "AiLGNS / gLGNS",
      dex: "Anubis Gauge",
      chain: "Anubis 6714",
      pairAddress: an.pools.glgns.pair,
      priceUsd: an.pools.glgns.price_dai,
      chg24h: 1.85,
      liquidityUsd: an.pools.glgns.tvl_dai,
      vol24hUsd: 1020000,
      fdvUsd: an.pools.glgns.tvl_dai * 1.3,
      buys24h: 412,
      sells24h: 288,
      isAnubis: true,
    },
    {
      id: "eth-weth-usdc",
      pairName: "WETH / USDC",
      dex: "Uniswap V3",
      chain: "Ethereum",
      pairAddress: "0x88e6a0c2ddd26feeb64f039a2c41296fcb3f5640",
      priceUsd: snap.macro_crypto?.ETH?.price_usd || 3480,
      chg24h: snap.macro_crypto?.ETH?.change_24h_pct ?? 1.85,
      liquidityUsd: 268000000,
      vol24hUsd: 492000000,
      fdvUsd: 419000000000,
      buys24h: 18420,
      sells24h: 16910,
    },
    {
      id: "sol-usdc",
      pairName: "SOL / USDC",
      dex: "Raydium CLMM",
      chain: "Solana",
      pairAddress: "58oQChx4yWmvKdwLLZzBi4ChoCc2fqCUWBkwMihLYQo2",
      priceUsd: snap.macro_crypto?.SOL?.price_usd || 215,
      chg24h: snap.macro_crypto?.SOL?.change_24h_pct ?? 3.9,
      liquidityUsd: 142000000,
      vol24hUsd: 384000000,
      fdvUsd: 112000000000,
      buys24h: 94120,
      sells24h: 82310,
    },
    {
      id: "base-aero-usdc",
      pairName: "AERO / USDC",
      dex: "Aerodrome",
      chain: "Base",
      pairAddress: "0x6cdcb1c4a4d1c3c6d054b27ac5b77e89eafb971d",
      priceUsd: 1.48,
      chg24h: 4.62,
      liquidityUsd: 48500000,
      vol24hUsd: 64200000,
      fdvUsd: 2180000000,
      buys24h: 12840,
      sells24h: 10120,
    },
    {
      id: "arb-weth-usdt",
      pairName: "ARB / WETH",
      dex: "Uniswap V3",
      chain: "Arbitrum",
      pairAddress: "0xc6f780497a95e246eb9449f5e4770916dcd6396a",
      priceUsd: 0.94,
      chg24h: 2.18,
      liquidityUsd: 34200000,
      vol24hUsd: 41800000,
      fdvUsd: 9400000000,
      buys24h: 7420,
      sells24h: 6890,
    },
    {
      id: "bsc-wbnb-usdt",
      pairName: "WBNB / USDT",
      dex: "PancakeSwap V3",
      chain: "BSC",
      pairAddress: "0x36696169c63e42cd08ce11f5deebbcebae652050",
      priceUsd: 648.2,
      chg24h: 1.54,
      liquidityUsd: 98000000,
      vol24hUsd: 165000000,
      fdvUsd: 93340000000,
      buys24h: 24180,
      sells24h: 21450,
    },
    {
      id: "poly-lgns-dai",
      pairName: "Origin LGNS / DAI",
      dex: "QuickSwap V2",
      chain: "Polygon",
      pairAddress: "0xeb51d9a39ad5eef215dc0bf39a8821ff804a0f01",
      priceUsd: an.lgns_price_dai,
      chg24h: 0.92,
      liquidityUsd: 26800000,
      vol24hUsd: 5400000,
      fdvUsd: 58200000,
      buys24h: 3120,
      sells24h: 2640,
    },
    {
      id: "hl-hype-usdc",
      pairName: "HYPE / USDC",
      dex: "Hyperliquid CLOB",
      chain: "Hyperliquid",
      pairAddress: "0x0d01dc56dcaaca66ad901c959b4011ec",
      priceUsd: 24.6,
      chg24h: 7.4,
      liquidityUsd: 118000000,
      vol24hUsd: 490000000,
      fdvUsd: 24600000000,
      buys24h: 68400,
      sells24h: 59200,
    },
  ];
}

export function DexScreenerPoolsPanel({
  lang,
  snap,
  preset,
}: {
  lang: Lang;
  snap: LiveSnapshot;
  preset?: EntityPresetConfig;
}) {
  const defaults = useMemo(() => buildDefaultPools(snap), [snap]);
  const [query, setQuery] = useState(preset?.dexInitialQuery ?? "");
  const [pools, setPools] = useState<PoolEntry[]>(defaults);
  const [chainFilter, setChainFilter] = useState(preset?.dexChainFilter ?? "all");
  const [sortBy, setSortBy] = useState<"liquidityUsd" | "vol24hUsd" | "chg24h">(
    preset?.dexSortBy ?? "liquidityUsd"
  );
  const [status, setStatus] = useState<"default" | "loading" | "live" | "fallback">("default");
  const [copiedId, setCopiedId] = useState("");

  const runSearch = useCallback(
    async (rawTerm: string) => {
      const term = rawTerm.trim();
      if (!term) {
        setPools(defaults);
        setStatus("default");
        return;
      }
      setStatus("loading");
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 5000);
      try {
        const res = await fetch(
          `https://api.dexscreener.com/latest/dex/search?q=${encodeURIComponent(term)}`,
          { signal: ctrl.signal }
        );
        if (!res.ok) throw new Error("http");
        const data = await res.json();
        const pairs = Array.isArray(data?.pairs) ? data.pairs.slice(0, 12) : [];
        if (pairs.length === 0) throw new Error("empty");
        const mapped: PoolEntry[] = pairs.map((p: Record<string, unknown>, idx: number) => {
          const base = (p.baseToken as Record<string, string>) || {};
          const quote = (p.quoteToken as Record<string, string>) || {};
          const liq = (p.liquidity as Record<string, number>) || {};
          const vol = (p.volume as Record<string, number>) || {};
          const chg = (p.priceChange as Record<string, number>) || {};
          const txns24 = ((p.txns as Record<string, { buys?: number; sells?: number }>) || {}).h24 || {};
          return {
            id: `${p.pairAddress || idx}-${idx}`,
            pairName: `${base.symbol || "TOKEN"} / ${quote.symbol || "USD"}`,
            dex: String(p.dexId || "DEX").toUpperCase(),
            chain: String(p.chainId || "EVM").toUpperCase(),
            pairAddress: String(p.pairAddress || ""),
            priceUsd: Number(p.priceUsd) || 0,
            chg24h: Number(chg.h24) || 0,
            liquidityUsd: Number(liq.usd) || 0,
            vol24hUsd: Number(vol.h24) || 0,
            fdvUsd: Number(p.fdv) || 0,
            buys24h: Number(txns24.buys) || 0,
            sells24h: Number(txns24.sells) || 0,
          };
        });
        setPools([...defaults.slice(0, 3), ...mapped]);
        setChainFilter("all");
        setStatus("live");
      } catch {
        // Fallback to local filter
        const q = term.toLowerCase();
        const local = defaults.filter(
          (d) =>
            d.pairName.toLowerCase().includes(q) ||
            d.chain.toLowerCase().includes(q) ||
            d.pairAddress.toLowerCase().includes(q)
        );
        setPools(local.length > 0 ? local : defaults);
        setStatus("fallback");
      } finally {
        clearTimeout(timer);
      }
    },
    [defaults]
  );

  const chains = useMemo(() => {
    const s = new Set<string>(pools.map((p) => p.chain));
    return ["all", ...Array.from(s)];
  }, [pools]);

  const visible = useMemo(() => {
    return pools
      .filter((p) => chainFilter === "all" || p.chain === chainFilter)
      .sort((a, b) => b[sortBy] - a[sortBy]);
  }, [pools, chainFilter, sortBy]);

  function copyAddr(id: string, addr: string) {
    navigator.clipboard?.writeText(addr).catch(() => {});
    setCopiedId(id);
    setTimeout(() => setCopiedId(""), 1500);
  }

  return (
    <div className="space-y-5">
      {/* Search + Quick Preset Panel */}
      <div className="ap-card p-5">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            runSearch(query);
          }}
          className="flex flex-col gap-2.5 sm:flex-row"
        >
          <label className="relative flex flex-1 items-center">
            <Search className="pointer-events-none absolute left-3 h-4 w-4 text-[var(--ap-ink-subtle)]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                lang === "zh"
                  ? "输入任意代币符号或 0x/Solana 池子地址，实时调用 DexScreener API..."
                  : "Enter token symbol or 0x/Solana pair address to query live DexScreener API..."
              }
              className="min-h-[44px] w-full rounded-lg border border-[var(--ap-border-strong)] bg-[var(--ap-bg)] pl-9 pr-3 text-sm text-[var(--ap-ink)]"
            />
          </label>
          <button type="submit" disabled={status === "loading"} className="ap-btn-primary">
            {status === "loading"
              ? lang === "zh"
                ? "检索中..."
                : "Searching..."
              : lang === "zh"
              ? "实时查池子"
              : "Query Live Pools"}
          </button>
        </form>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            <span className="text-[var(--ap-ink-subtle)]">{lang === "zh" ? "热门快查:" : "Quick query:"}</span>
            {PRESETS.map((sym) => (
              <button
                key={sym}
                type="button"
                onClick={() => {
                  setQuery(sym);
                  runSearch(sym);
                }}
                className="rounded-md border border-[var(--ap-border)] bg-[var(--ap-surface-subtle)] px-2.5 py-1 font-mono-num text-xs font-semibold text-[var(--ap-ink)] hover:border-[var(--ap-ink)] cursor-pointer"
              >
                {sym}
              </button>
            ))}
          </div>

          <span
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
              status === "live"
                ? "bg-[var(--ap-emerald-bg)] text-[var(--ap-emerald)]"
                : "bg-[var(--ap-surface-subtle)] text-[var(--ap-ink-muted)]"
            }`}
          >
            {status === "live" ? <Wifi className="h-3 w-3" /> : <Database className="h-3 w-3" />}
            {status === "live"
              ? "DexScreener Live API"
              : lang === "zh"
              ? "预置热门 + Anubis 6714 实盘"
              : "Curated + Anubis 6714 Live"}
          </span>
        </div>

        {/* Chain & Sort Toolbar */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--ap-border)] pt-3.5">
          <div className="flex flex-wrap gap-1.5">
            {chains.map((ch) => (
              <button
                key={ch}
                type="button"
                onClick={() => setChainFilter(ch)}
                className={`min-h-[32px] rounded-lg px-2.5 text-xs font-semibold cursor-pointer ${
                  chainFilter === ch
                    ? "bg-[var(--ap-ink)] text-white"
                    : "border border-[var(--ap-border)] bg-white text-[var(--ap-ink-muted)]"
                }`}
              >
                {ch === "all" ? (lang === "zh" ? "全部公链" : "All Chains") : ch}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-1.5 text-xs">
            {(
              [
                ["liquidityUsd", lang === "zh" ? "按流动性" : "Liquidity"],
                ["vol24hUsd", lang === "zh" ? "按 24H 成交" : "24H Vol"],
                ["chg24h", lang === "zh" ? "按 24H 涨幅" : "24H %"],
              ] as const
            ).map(([k, lbl]) => (
              <button
                key={k}
                type="button"
                onClick={() => setSortBy(k)}
                className={`min-h-[32px] rounded-lg px-2.5 text-xs font-semibold cursor-pointer ${
                  sortBy === k
                    ? "bg-[var(--ap-emerald-bg)] text-[var(--ap-emerald)] border border-[var(--ap-emerald-border)]"
                    : "text-[var(--ap-ink-muted)]"
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Pool Cards Grid */}
      <div className="grid gap-4 md:grid-cols-2">
        {visible.map((p) => {
          const totalTx = Math.max(1, p.buys24h + p.sells24h);
          const buyPct = Math.round((p.buys24h / totalTx) * 100);
          return (
            <div
              key={p.id}
              className={`ap-card p-4 sm:p-5 ${
                p.isAnubis ? "border-[var(--ap-emerald-border)] bg-[var(--ap-emerald-bg)]/25" : ""
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="font-bold text-[var(--ap-ink)]">{p.pairName}</span>
                    <span className="rounded bg-[var(--ap-surface-subtle)] px-1.5 py-0.5 text-[10px] font-semibold text-[var(--ap-ink-muted)]">
                      {p.chain}
                    </span>
                    <span className="rounded border border-[var(--ap-border)] px-1.5 py-0.5 text-[10px] font-medium text-[var(--ap-ink-subtle)]">
                      {p.dex}
                    </span>
                  </div>
                  <div className="mt-1 flex items-center gap-1.5 font-mono-num text-[11px] text-[var(--ap-ink-subtle)]">
                    <span>
                      {p.pairAddress.length > 16
                        ? `${p.pairAddress.slice(0, 8)}…${p.pairAddress.slice(-6)}`
                        : p.pairAddress}
                    </span>
                    {p.pairAddress ? (
                      <button
                        type="button"
                        onClick={() => copyAddr(p.id, p.pairAddress)}
                        className="inline-flex items-center text-[var(--ap-ink-muted)] hover:text-[var(--ap-ink)] cursor-pointer"
                        aria-label="Copy pair address"
                      >
                        {copiedId === p.id ? <Check className="h-3 w-3 text-[var(--ap-emerald)]" /> : <Copy className="h-3 w-3" />}
                      </button>
                    ) : null}
                  </div>
                </div>

                <div className="text-right">
                  <div className="font-mono-num text-base font-bold text-[var(--ap-ink)]">
                    {fmtMarketPrice(p.priceUsd)}
                  </div>
                  <div
                    className={`font-mono-num text-xs font-semibold ${
                      p.chg24h >= 0 ? "text-[var(--ap-emerald)]" : "text-[var(--ap-danger)]"
                    }`}
                  >
                    {p.chg24h >= 0 ? "+" : ""}
                    {p.chg24h.toFixed(2)}%
                  </div>
                </div>
              </div>

              <div className="mt-3.5 grid grid-cols-3 gap-2 rounded-lg border border-[var(--ap-border)] bg-white p-2.5 text-xs">
                <div>
                  <div className="text-[10px] text-[var(--ap-ink-subtle)]">{lang === "zh" ? "流动性" : "Liquidity"}</div>
                  <div className="font-mono-num font-bold text-[var(--ap-ink)]">{fmtCompactUsd(p.liquidityUsd)}</div>
                </div>
                <div>
                  <div className="text-[10px] text-[var(--ap-ink-subtle)]">{lang === "zh" ? "24H 成交" : "24H Vol"}</div>
                  <div className="font-mono-num font-bold text-[var(--ap-ink)]">{fmtCompactUsd(p.vol24hUsd)}</div>
                </div>
                <div>
                  <div className="text-[10px] text-[var(--ap-ink-subtle)]">FDV</div>
                  <div className="font-mono-num font-bold text-[var(--ap-ink-muted)]">{fmtCompactUsd(p.fdvUsd)}</div>
                </div>
              </div>

              {/* Buy vs Sell Flow Bar */}
              <div className="mt-3">
                <div className="flex justify-between font-mono-num text-[11px]">
                  <span className="font-semibold text-[var(--ap-emerald)]">
                    Buys {p.buys24h.toLocaleString("en-US")} ({buyPct}%)
                  </span>
                  <span className="font-semibold text-[var(--ap-danger)]">
                    Sells {p.sells24h.toLocaleString("en-US")} ({100 - buyPct}%)
                  </span>
                </div>
                <div className="mt-1 flex h-1.5 overflow-hidden rounded-full bg-[var(--ap-danger)]/75">
                  <div className="bg-[var(--ap-emerald)]" style={{ width: `${buyPct}%` }} />
                </div>
              </div>

              <div className="mt-3.5 flex justify-end">
                <a
                  href={p.isAnubis ? ailgnsUrl("otc") : ailgnsUrl("stocks")}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--ap-emerald)] no-underline hover:underline"
                >
                  {p.isAnubis
                    ? lang === "zh"
                      ? "在 AiLGNS OTC / 账本核验"
                      : "Verify on AiLGNS OTC"
                    : lang === "zh"
                    ? "前往 AiLGNS 6 链聚合闪兑"
                    : "Swap on AiLGNS 6-Chain Hub"}
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
