"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowUpRight, Database, Wifi } from "lucide-react";
import type { LiveSnapshot } from "@/lib/data";
import { ailgnsUrl, type Lang } from "@/lib/i18n";
import { fmtCompactUsd, fmtMarketPrice } from "@/lib/market";
import type { EntityPresetConfig } from "@/lib/productEntities";

interface BubbleCoin {
  id: string;
  symbol: string;
  name: string;
  sector: "Anubis 6714" | "L1" | "L2" | "DeFi" | "AI" | "Meme";
  price: number;
  chg24h: number;
  chg7d: number;
  mcap: number;
  vol24h: number;
  route: string;
}

function buildBubbles(snap: LiveSnapshot): BubbleCoin[] {
  const btc = snap.macro_crypto?.BTC?.price_usd || 96400;
  const eth = snap.macro_crypto?.ETH?.price_usd || 3480;
  const sol = snap.macro_crypto?.SOL?.price_usd || 215;

  return [
    { id: "ailgns", symbol: "AiLGNS", name: "AiLGNS (6714)", sector: "Anubis 6714", price: snap.anubis.ailgns_price_dai, chg24h: 1.42, chg7d: 4.18, mcap: snap.anubis.ailgns_dai_tvl_dai, vol24h: 6480000, route: "otc" },
    { id: "lgns", symbol: "LGNS", name: "Origin LGNS", sector: "Anubis 6714", price: snap.anubis.lgns_price_dai, chg24h: 0.96, chg7d: 2.95, mcap: snap.anubis.pools.lgns.tvl_dai, vol24h: 8920000, route: "otc/lgns" },
    { id: "glgns", symbol: "gLGNS", name: "Governance LGNS", sector: "Anubis 6714", price: snap.anubis.glgns_price_dai, chg24h: 1.85, chg7d: 5.12, mcap: snap.anubis.pools.glgns.tvl_dai, vol24h: 1040000, route: "lpmatch" },
    { id: "bitcoin", symbol: "BTC", name: "Bitcoin", sector: "L1", price: btc, chg24h: snap.macro_crypto?.BTC?.change_24h_pct ?? 2.4, chg7d: 5.4, mcap: btc * 19820000, vol24h: 36800000000, route: "stocks" },
    { id: "ethereum", symbol: "ETH", name: "Ethereum", sector: "L1", price: eth, chg24h: snap.macro_crypto?.ETH?.change_24h_pct ?? 1.8, chg7d: 3.7, mcap: eth * 120500000, vol24h: 18400000000, route: "stocks" },
    { id: "solana", symbol: "SOL", name: "Solana", sector: "L1", price: sol, chg24h: snap.macro_crypto?.SOL?.change_24h_pct ?? 3.9, chg7d: 6.8, mcap: sol * 485000000, vol24h: 4980000000, route: "stocks" },
    { id: "binancecoin", symbol: "BNB", name: "BNB", sector: "L1", price: 648.2, chg24h: 1.54, chg7d: 3.2, mcap: 93340000000, vol24h: 2140000000, route: "stocks" },
    { id: "ripple", symbol: "XRP", name: "XRP", sector: "L1", price: 2.41, chg24h: 3.28, chg7d: 7.1, mcap: 138300000000, vol24h: 6910000000, route: "stocks" },
    { id: "bittensor", symbol: "TAO", name: "Bittensor", sector: "AI", price: 492.5, chg24h: 6.85, chg7d: 14.2, mcap: 4050000000, vol24h: 325000000, route: "stocks" },
    { id: "chainlink", symbol: "LINK", name: "Chainlink", sector: "DeFi", price: 22.8, chg24h: 2.95, chg7d: 6.4, mcap: 14400000000, vol24h: 1120000000, route: "stocks" },
    { id: "aave", symbol: "AAVE", name: "Aave", sector: "DeFi", price: 318.4, chg24h: 4.42, chg7d: 9.8, mcap: 4780000000, vol24h: 615000000, route: "stocks" },
    { id: "uniswap", symbol: "UNI", name: "Uniswap", sector: "DeFi", price: 13.92, chg24h: -1.45, chg7d: 2.1, mcap: 8350000000, vol24h: 472000000, route: "stocks" },
    { id: "sui", symbol: "SUI", name: "Sui", sector: "L1", price: 4.18, chg24h: 5.62, chg7d: 12.1, mcap: 12600000000, vol24h: 1840000000, route: "stocks" },
    { id: "hyperliquid", symbol: "HYPE", name: "Hyperliquid", sector: "DeFi", price: 24.6, chg24h: 7.4, chg7d: 16.5, mcap: 8200000000, vol24h: 490000000, route: "perp" },
    { id: "render-token", symbol: "RENDER", name: "Render", sector: "AI", price: 8.15, chg24h: 4.88, chg7d: 10.4, mcap: 4210000000, vol24h: 390000000, route: "stocks" },
    { id: "fetch-ai", symbol: "FET", name: "Artificial Superintel", sector: "AI", price: 1.54, chg24h: -2.35, chg7d: -3.8, mcap: 3820000000, vol24h: 310000000, route: "stocks" },
    { id: "avalanche-2", symbol: "AVAX", name: "Avalanche", sector: "L1", price: 41.2, chg24h: -1.92, chg7d: -2.4, mcap: 16900000000, vol24h: 720000000, route: "stocks" },
    { id: "arbitrum", symbol: "ARB", name: "Arbitrum", sector: "L2", price: 0.94, chg24h: -3.14, chg7d: -5.1, mcap: 3980000000, vol24h: 485000000, route: "stocks" },
    { id: "optimism", symbol: "OP", name: "Optimism", sector: "L2", price: 2.12, chg24h: 2.34, chg7d: 5.8, mcap: 2860000000, vol24h: 312000000, route: "stocks" },
    { id: "aerodrome-finance", symbol: "AERO", name: "Aerodrome (Base)", sector: "L2", price: 1.48, chg24h: 4.62, chg7d: 11.4, mcap: 1150000000, vol24h: 195000000, route: "stocks" },
    { id: "dogecoin", symbol: "DOGE", name: "Dogecoin", sector: "Meme", price: 0.34, chg24h: -2.75, chg7d: 4.5, mcap: 49800000000, vol24h: 3420000000, route: "stocks" },
    { id: "pepe", symbol: "PEPE", name: "Pepe", sector: "Meme", price: 0.0000184, chg24h: 5.42, chg7d: 11.2, mcap: 7740000000, vol24h: 1980000000, route: "stocks" },
    { id: "dogwifcoin", symbol: "WIF", name: "dogwifhat", sector: "Meme", price: 2.38, chg24h: -4.15, chg7d: 8.6, mcap: 2380000000, vol24h: 690000000, route: "stocks" },
    { id: "near", symbol: "NEAR", name: "NEAR Protocol", sector: "AI", price: 5.62, chg24h: 3.15, chg7d: 8.3, mcap: 6580000000, vol24h: 440000000, route: "stocks" },
  ];
}

function bubbleColors(chg: number): { fill: string; stroke: string; text: string } {
  if (chg >= 5) return { fill: "#047857", stroke: "#064e3b", text: "#ffffff" };
  if (chg >= 1.5) return { fill: "#10b981", stroke: "#047857", text: "#ffffff" };
  if (chg >= 0) return { fill: "#d1fae5", stroke: "#059669", text: "#065f46" };
  if (chg > -2.5) return { fill: "#fee2e2", stroke: "#dc2626", text: "#991b1b" };
  return { fill: "#b91c1c", stroke: "#7f1d1d", text: "#ffffff" };
}

export function CryptoBubblesHeatmapPanel({
  lang,
  snap,
  preset,
}: {
  lang: Lang;
  snap: LiveSnapshot;
  preset?: EntityPresetConfig;
}) {
  const initial = useMemo(() => buildBubbles(snap), [snap]);
  const [coins, setCoins] = useState<BubbleCoin[]>(initial);
  const [live, setLive] = useState(false);
  const [sizeBy, setSizeBy] = useState<"change" | "mcap" | "vol24h">(preset?.bubbleSizeBy ?? "change");
  const [tf, setTf] = useState<"24h" | "7d">(preset?.bubbleTf ?? "24h");
  const [sector, setSector] = useState<string>(preset?.bubbleSector ?? "all");
  const [selectedId, setSelectedId] = useState<string>(preset?.bubbleSelectedId ?? "ailgns");
  const limitCount = preset?.bubbleLimit;

  useEffect(() => {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 4500);
    const ids = initial
      .filter((c) => c.sector !== "Anubis 6714")
      .map((c) => c.id)
      .join(",");
    fetch(
      `https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&ids=${encodeURIComponent(ids)}&price_change_percentage=24h,7d`,
      { signal: ctrl.signal }
    )
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error("http"))))
      .then((data) => {
        if (!Array.isArray(data) || data.length === 0) return;
        const map = new Map<string, Record<string, unknown>>();
        for (const item of data) {
          if (item && typeof item.id === "string") map.set(item.id, item);
        }
        setCoins((prev) =>
          prev.map((c) => {
            const hit = map.get(c.id);
            if (!hit) return c;
            return {
              ...c,
              price: Number(hit.current_price) || c.price,
              chg24h: Number(hit.price_change_percentage_24h) ?? c.chg24h,
              chg7d: Number(hit.price_change_percentage_7d_in_currency) ?? c.chg7d,
              mcap: Number(hit.market_cap) || c.mcap,
              vol24h: Number(hit.total_volume) || c.vol24h,
            };
          })
        );
        setLive(true);
      })
      .catch(() => {})
      .finally(() => clearTimeout(timer));
    return () => {
      clearTimeout(timer);
      ctrl.abort();
    };
  }, [initial]);

  const filtered = useMemo(() => {
    const base = coins.filter((c) => sector === "all" || c.sector === sector);
    if (limitCount && sector === "all" && limitCount < base.length) {
      return [...base].sort((a, b) => b.mcap - a.mcap).slice(0, limitCount);
    }
    return base;
  }, [coins, sector, limitCount]);

  // Deterministic non-overlapping packed grid/spiral SVG coordinates (viewBox 760 x 430)
  const laidOut = useMemo(() => {
    const W = 760;
    const H = 430;
    const metrics = filtered.map((c) => {
      const chg = tf === "24h" ? c.chg24h : c.chg7d;
      const raw =
        sizeBy === "change"
          ? Math.abs(chg) + 1.2
          : sizeBy === "mcap"
          ? Math.log10(Math.max(1e6, c.mcap)) - 5
          : Math.log10(Math.max(1e5, c.vol24h)) - 4;
      return { c, chg, raw: Math.max(0.5, raw) };
    });

    const maxRaw = Math.max(...metrics.map((m) => m.raw), 1);
    const minRaw = Math.min(...metrics.map((m) => m.raw), 0);
    const span = Math.max(0.1, maxRaw - minRaw);

    const sorted = [...metrics].sort((a, b) => b.raw - a.raw);
    const placed: Array<{ c: BubbleCoin; chg: number; x: number; y: number; r: number }> = [];

    for (const item of sorted) {
      const norm = (item.raw - minRaw) / span;
      const r = filtered.length <= 5 ? 46 + norm * 28 : 28 + norm * 30;
      let bx = W / 2;
      let by = H / 2;
      let found = false;

      // Golden-angle spiral placement with strict collision & boundary checks
      for (let step = 0; step < 650; step++) {
        const angle = step * 0.42;
        const dist = step * 1.05;
        const tx = W / 2 + Math.cos(angle) * dist * 1.38;
        const ty = H / 2 + Math.sin(angle) * dist * 0.78;
        if (tx - r < 8 || tx + r > W - 8 || ty - r < 8 || ty + r > H - 8) continue;
        let collides = false;
        for (const p of placed) {
          const dx = tx - p.x;
          const dy = ty - p.y;
          if (dx * dx + dy * dy < (r + p.r + 5) * (r + p.r + 5)) {
            collides = true;
            break;
          }
        }
        if (!collides) {
          bx = tx;
          by = ty;
          found = true;
          break;
        }
      }
      if (!found) {
        // Fallback tidy grid spot
        const idx = placed.length;
        bx = 70 + (idx % 6) * 124;
        by = 65 + Math.floor(idx / 6) * 110;
      }
      placed.push({ c: item.c, chg: item.chg, x: bx, y: by, r });
    }
    return placed;
  }, [filtered, sizeBy, tf]);

  const activeCoin = filtered.find((c) => c.id === selectedId) || filtered[0] || coins[0];
  const activeChg = tf === "24h" ? activeCoin.chg24h : activeCoin.chg7d;

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="ap-card flex flex-wrap items-center justify-between gap-3 p-4">
        <div className="flex flex-wrap gap-1.5">
          {["all", "Anubis 6714", "L1", "L2", "DeFi", "AI", "Meme"].map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setSector(s)}
              className={`min-h-[34px] rounded-lg px-3 text-xs font-semibold cursor-pointer ${
                sector === s
                  ? "bg-[var(--ap-ink)] text-white"
                  : "border border-[var(--ap-border)] bg-white text-[var(--ap-ink-muted)]"
              }`}
            >
              {s === "all" ? (lang === "zh" ? "全部" : "All") : s}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex rounded-lg border border-[var(--ap-border)] bg-[var(--ap-bg)] p-0.5 text-xs">
            {(
              [
                ["change", lang === "zh" ? "按涨跌幅" : "Change %"],
                ["mcap", lang === "zh" ? "按市值" : "Mkt Cap"],
                ["vol24h", lang === "zh" ? "按成交额" : "Volume"],
              ] as const
            ).map(([k, lbl]) => (
              <button
                key={k}
                type="button"
                onClick={() => setSizeBy(k)}
                className={`rounded-md px-2.5 py-1 font-semibold cursor-pointer ${
                  sizeBy === k ? "bg-[var(--ap-ink)] text-white" : "text-[var(--ap-ink-muted)]"
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>

          <div className="flex rounded-lg border border-[var(--ap-border)] bg-[var(--ap-bg)] p-0.5 text-xs">
            {(["24h", "7d"] as const).map((w) => (
              <button
                key={w}
                type="button"
                onClick={() => setTf(w)}
                className={`rounded-md px-2.5 py-1 font-semibold uppercase cursor-pointer ${
                  tf === w ? "bg-[var(--ap-emerald)] text-white" : "text-[var(--ap-ink-muted)]"
                }`}
              >
                {w}
              </button>
            ))}
          </div>

          <span className="inline-flex items-center gap-1 rounded-full bg-[var(--ap-surface-subtle)] px-2.5 py-1 text-[11px] font-semibold text-[var(--ap-ink-muted)]">
            {live ? <Wifi className="h-3 w-3 text-[var(--ap-emerald)]" /> : <Database className="h-3 w-3" />}
            {live ? "Live" : "Snapshot"}
          </span>
        </div>
      </div>

      {/* Main Canvas + Inspector */}
      <div className="grid gap-5 lg:grid-cols-12">
        <div className="ap-card overflow-hidden bg-[var(--ap-bg)] p-3 lg:col-span-8">
          <svg
            viewBox="0 0 760 430"
            className="h-auto w-full select-none"
            role="img"
            aria-label="Interactive crypto 24h bubble heatmap"
          >
            {laidOut.map((node) => {
              const col = bubbleColors(node.chg);
              const isSelected = node.c.id === activeCoin.id;
              return (
                <g
                  key={node.c.id}
                  onClick={() => setSelectedId(node.c.id)}
                  className="cursor-pointer transition-opacity hover:opacity-90"
                >
                  <circle
                    cx={node.x}
                    cy={node.y}
                    r={node.r}
                    fill={col.fill}
                    stroke={isSelected ? "#0f172a" : col.stroke}
                    strokeWidth={isSelected ? 3.5 : 1.5}
                  />
                  <text
                    x={node.x}
                    y={node.y - 3}
                    textAnchor="middle"
                    fill={col.text}
                    fontSize={Math.max(10, Math.min(16, node.r * 0.34))}
                    fontWeight="700"
                  >
                    {node.c.symbol}
                  </text>
                  <text
                    x={node.x}
                    y={node.y + Math.max(11, node.r * 0.34)}
                    textAnchor="middle"
                    fill={col.text}
                    fontSize={Math.max(9, Math.min(12, node.r * 0.25))}
                    fontWeight="600"
                    className="font-mono-num"
                  >
                    {node.chg >= 0 ? "+" : ""}
                    {node.chg.toFixed(2)}%
                  </text>
                </g>
              );
            })}
          </svg>
          <p className="mt-2 text-center text-[11px] text-[var(--ap-ink-subtle)]">
            {lang === "zh"
              ? "点击任意彩色气泡查看实时市值、成交额与 AiLGNS 快捷兑换入口"
              : "Click any bubble to inspect price, market cap, volume & instant swap route"}
          </p>
        </div>

        {/* Selected Coin Inspector */}
        <div className="ap-card flex flex-col justify-between p-5 lg:col-span-4">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="rounded bg-[var(--ap-surface-subtle)] px-2 py-0.5 text-xs font-semibold text-[var(--ap-ink-muted)]">
                {activeCoin.sector}
              </span>
              <span
                className={`font-mono-num rounded px-2 py-0.5 text-xs font-bold ${
                  activeChg >= 0
                    ? "bg-[var(--ap-emerald-bg)] text-[var(--ap-emerald)]"
                    : "bg-[var(--ap-danger-bg)] text-[var(--ap-danger)]"
                }`}
              >
                {tf.toUpperCase()} {activeChg >= 0 ? "+" : ""}
                {activeChg.toFixed(2)}%
              </span>
            </div>

            <h2 className="font-display mt-3 text-2xl font-bold text-[var(--ap-ink)]">
              {activeCoin.symbol}
            </h2>
            <p className="text-xs text-[var(--ap-ink-muted)]">{activeCoin.name}</p>

            <div className="font-mono-num mt-4 text-3xl font-bold text-[var(--ap-ink)]">
              {fmtMarketPrice(activeCoin.price)}
            </div>

            <dl className="mt-5 divide-y divide-[var(--ap-border)] text-xs">
              <div className="flex justify-between py-2.5">
                <dt className="text-[var(--ap-ink-muted)]">24H {lang === "zh" ? "涨跌幅" : "Change"}</dt>
                <dd className={`font-mono-num font-bold ${activeCoin.chg24h >= 0 ? "text-[var(--ap-emerald)]" : "text-[var(--ap-danger)]"}`}>
                  {activeCoin.chg24h >= 0 ? "+" : ""}
                  {activeCoin.chg24h.toFixed(2)}%
                </dd>
              </div>
              <div className="flex justify-between py-2.5">
                <dt className="text-[var(--ap-ink-muted)]">7D {lang === "zh" ? "涨跌幅" : "Change"}</dt>
                <dd className={`font-mono-num font-bold ${activeCoin.chg7d >= 0 ? "text-[var(--ap-emerald)]" : "text-[var(--ap-danger)]"}`}>
                  {activeCoin.chg7d >= 0 ? "+" : ""}
                  {activeCoin.chg7d.toFixed(2)}%
                </dd>
              </div>
              <div className="flex justify-between py-2.5">
                <dt className="text-[var(--ap-ink-muted)]">{lang === "zh" ? "市值 / 核心 TVL" : "Market Cap / TVL"}</dt>
                <dd className="font-mono-num font-semibold">{fmtCompactUsd(activeCoin.mcap)}</dd>
              </div>
              <div className="flex justify-between py-2.5">
                <dt className="text-[var(--ap-ink-muted)]">{lang === "zh" ? "24H 成交额" : "24H Volume"}</dt>
                <dd className="font-mono-num font-semibold">{fmtCompactUsd(activeCoin.vol24h)}</dd>
              </div>
            </dl>
          </div>

          <a
            href={ailgnsUrl(activeCoin.route)}
            target="_blank"
            rel="noopener noreferrer"
            className="ap-btn-primary mt-5 w-full text-xs"
          >
            {lang === "zh"
              ? `去 AiLGNS 交易 / 兑换 ${activeCoin.symbol}`
              : `Swap / Trade ${activeCoin.symbol} on AiLGNS`}
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    </div>
  );
}
