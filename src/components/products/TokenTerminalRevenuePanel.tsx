"use client";

import { useMemo, useState } from "react";
import { ArrowUpDown, ArrowUpRight, BarChart3 } from "lucide-react";
import type { LiveSnapshot } from "@/lib/data";
import { ailgnsUrl, type Lang } from "@/lib/i18n";
import { fmtCompactUsd } from "@/lib/market";
import type { EntityPresetConfig } from "@/lib/productEntities";

type Sector = "L1/L2" | "DEX" | "Lending" | "Perps" | "Stablecoin" | "Staking" | "Anubis DeFi";

interface ProtocolRow {
  id: string;
  name: string;
  ticker: string;
  sector: Sector;
  fees30dM: number;
  rev30dM: number;
  fdvM: number;
  isAnubis?: boolean;
}

type ProtoSort = "fees30dM" | "rev30dM" | "pf" | "ps" | "fdvM";

function buildProtocols(snap: LiveSnapshot): ProtocolRow[] {
  const anubisTvlM =
    ((snap.anubis.ailgns_dai_tvl_dai || 0) +
      (snap.anubis.pools.lgns.tvl_dai || 0) +
      (snap.anubis.pools.glgns.tvl_dai || 0)) /
    1e6;
  return [
    { id: "tether", name: "Tether", ticker: "USDT", sector: "Stablecoin", fees30dM: 570, rev30dM: 542, fdvM: 142100 },
    { id: "circle", name: "Circle", ticker: "USDC", sector: "Stablecoin", fees30dM: 165, rev30dM: 82.5, fdvM: 46900 },
    { id: "ethereum", name: "Ethereum", ticker: "ETH", sector: "L1/L2", fees30dM: 182, rev30dM: 134, fdvM: 418000 },
    { id: "solana", name: "Solana", ticker: "SOL", sector: "L1/L2", fees30dM: 148, rev30dM: 74, fdvM: 126000 },
    { id: "uniswap", name: "Uniswap", ticker: "UNI", sector: "DEX", fees30dM: 94, rev30dM: 16, fdvM: 13900 },
    { id: "raydium", name: "Raydium", ticker: "RAY", sector: "DEX", fees30dM: 86, rev30dM: 14, fdvM: 2850 },
    { id: "lido", name: "Lido", ticker: "LDO", sector: "Staking", fees30dM: 81.7, rev30dM: 8.2, fdvM: 1850 },
    { id: "hyperliquid", name: "Hyperliquid", ticker: "HYPE", sector: "Perps", fees30dM: 78, rev30dM: 72, fdvM: 21400 },
    { id: "jito", name: "Jito MEV", ticker: "JTO", sector: "Staking", fees30dM: 72, rev30dM: 10.8, fdvM: 3100 },
    { id: "aave", name: "Aave", ticker: "AAVE", sector: "Lending", fees30dM: 54, rev30dM: 18, fdvM: 5100 },
    { id: "aerodrome", name: "Aerodrome", ticker: "AERO", sector: "DEX", fees30dM: 32, rev30dM: 31, fdvM: 2180 },
    { id: "gmx", name: "GMX", ticker: "GMX", sector: "Perps", fees30dM: 18, rev30dM: 6.5, fdvM: 340 },
    { id: "pendle", name: "Pendle", ticker: "PENDLE", sector: "Lending", fees30dM: 14, rev30dM: 11.2, fdvM: 1420 },
    {
      id: "anubis-dex",
      name: "Anubis Pools / AiLGNS",
      ticker: "AiLGNS",
      sector: "Anubis DeFi",
      fees30dM: 9.8,
      rev30dM: 6.4,
      fdvM: Number(Math.max(180, anubisTvlM * 1.15).toFixed(1)),
      isAnubis: true,
    },
  ];
}

export function TokenTerminalRevenuePanel({
  lang,
  snap,
  preset,
}: {
  lang: Lang;
  snap: LiveSnapshot;
  preset?: EntityPresetConfig;
}) {
  const base = useMemo(() => buildProtocols(snap), [snap]);
  const [sector, setSector] = useState<string>(preset?.ttSector ?? "all");
  const [sortBy, setSortBy] = useState<ProtoSort>("fees30dM");
  const [asc, setAsc] = useState(false);

  // Interactive P/F & P/S Real-Yield Valuation Calculator
  const [calcFdvM, setCalcFdvM] = useState(preset?.ttFdvM ?? 1200);
  const [calcAnnFeesM, setCalcAnnFeesM] = useState(preset?.ttAnnFeesM ?? 180);
  const [takeRatePct, setTakeRatePct] = useState(preset?.ttTakeRatePct ?? 35);
  const [holderSharePct, setHolderSharePct] = useState(preset?.ttHolderSharePct ?? 50);
  const focusPid = preset?.ttProtocolId;

  const enriched = useMemo(() => {
    return base.map((p) => {
      const annFeesM = p.fees30dM * 12;
      const annRevM = p.rev30dM * 12;
      const pf = annFeesM > 0 ? p.fdvM / annFeesM : 999;
      const ps = annRevM > 0 ? p.fdvM / annRevM : 999;
      const capturePct = p.fees30dM > 0 ? (p.rev30dM / p.fees30dM) * 100 : 0;
      return { ...p, annFeesM, annRevM, pf, ps, capturePct };
    });
  }, [base]);

  function onSort(k: ProtoSort) {
    if (sortBy === k) {
      setAsc(!asc);
    } else {
      setSortBy(k);
      setAsc(k === "pf" || k === "ps");
    }
  }

  const rows = useMemo(() => {
    return enriched
      .filter((r) => sector === "all" || r.sector === sector)
      .sort((a, b) => (asc ? a[sortBy] - b[sortBy] : b[sortBy] - a[sortBy]));
  }, [enriched, sector, sortBy, asc]);

  // Calculator math
  const calcAnnRevM = calcAnnFeesM * (takeRatePct / 100);
  const calcPf = calcAnnFeesM > 0 ? calcFdvM / calcAnnFeesM : 0;
  const calcPs = calcAnnRevM > 0 ? calcFdvM / calcAnnRevM : 0;
  const impliedRealYieldPct = calcFdvM > 0 ? ((calcAnnRevM * (holderSharePct / 100)) / calcFdvM) * 100 : 0;

  const valBand =
    calcPs > 0 && calcPs <= 12
      ? { label: lang === "zh" ? "低估现金牛区间 (≤12× P/S)" : "Value Cash-Flow Band (≤12× P/S)", cls: "bg-[var(--ap-emerald-bg)] text-[var(--ap-emerald)]" }
      : calcPs <= 30
      ? { label: lang === "zh" ? "合理成长估值 (12–30× P/S)" : "Fair Growth Band (12–30× P/S)", cls: "bg-[var(--ap-surface-subtle)] text-[var(--ap-ink)]" }
      : { label: lang === "zh" ? "高溢价叙事区间 (>30× P/S)" : "High Narrative Premium (>30× P/S)", cls: "bg-[var(--ap-amber-bg)] text-[var(--ap-amber)]" };

  return (
    <div className="space-y-5">
      {/* Leaderboard */}
      <div className="ap-card p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5">
            {["all", "Stablecoin", "L1/L2", "DEX", "Lending", "Staking", "Perps", "Anubis DeFi"].map((s) => (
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
                {s === "all" ? (lang === "zh" ? "全部赛道" : "All Sectors") : s}
              </button>
            ))}
          </div>
          <span className="text-xs text-[var(--ap-ink-subtle)]">
            {lang === "zh" ? "点击任意协议可载入下方估值器" : "Click any row to load into calculator"}
          </span>
        </div>

        <div className="overflow-x-auto rounded-xl border border-[var(--ap-border)]">
          <table className="w-full min-w-[720px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[var(--ap-border)] bg-[var(--ap-surface-subtle)] text-xs text-[var(--ap-ink-muted)]">
                <th className="px-3.5 py-3 font-semibold">{lang === "zh" ? "协议 / 赛道" : "Protocol"}</th>
                <th className="px-3.5 py-3 text-right">
                  <button type="button" onClick={() => onSort("fees30dM")} className="inline-flex items-center gap-1 font-semibold cursor-pointer">
                    {lang === "zh" ? "30D 手续费" : "30D Fees"} <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
                <th className="px-3.5 py-3 text-right">
                  <button type="button" onClick={() => onSort("rev30dM")} className="inline-flex items-center gap-1 font-semibold cursor-pointer">
                    {lang === "zh" ? "30D 协议收入" : "30D Revenue"} <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
                <th className="px-3.5 py-3 text-right font-semibold">{lang === "zh" ? "留存率" : "Take %"}</th>
                <th className="px-3.5 py-3 text-right">
                  <button type="button" onClick={() => onSort("fdvM")} className="inline-flex items-center gap-1 font-semibold cursor-pointer">
                    FDV <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
                <th className="px-3.5 py-3 text-right">
                  <button type="button" onClick={() => onSort("pf")} className="inline-flex items-center gap-1 font-semibold cursor-pointer">
                    P/F <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
                <th className="px-3.5 py-3 text-right">
                  <button type="button" onClick={() => onSort("ps")} className="inline-flex items-center gap-1 font-semibold cursor-pointer">
                    P/S <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--ap-border)] bg-white">
              {rows.map((p) => (
                <tr
                  key={p.id}
                  onClick={() => {
                    setCalcFdvM(p.fdvM);
                    setCalcAnnFeesM(Math.round(p.annFeesM));
                    setTakeRatePct(Math.round(p.capturePct));
                  }}
                  className={`cursor-pointer transition-colors hover:bg-[var(--ap-bg)] ${
                    focusPid === p.id || (!focusPid && p.isAnubis) ? "bg-[var(--ap-emerald-bg)]/45" : ""
                  }`}
                >
                  <td className="px-3.5 py-3">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-[var(--ap-ink)]">{p.name}</span>
                      <span className="font-mono-num text-xs text-[var(--ap-ink-subtle)]">{p.ticker}</span>
                      <span className="rounded bg-[var(--ap-surface-subtle)] px-1.5 py-0.5 text-[10px] font-semibold text-[var(--ap-ink-muted)]">
                        {p.sector}
                      </span>
                    </div>
                  </td>
                  <td className="px-3.5 py-3 text-right font-mono-num text-xs font-semibold">
                    {fmtCompactUsd(p.fees30dM * 1e6)}
                  </td>
                  <td className="px-3.5 py-3 text-right font-mono-num text-xs font-semibold text-[var(--ap-emerald)]">
                    {fmtCompactUsd(p.rev30dM * 1e6)}
                  </td>
                  <td className="px-3.5 py-3 text-right font-mono-num text-xs text-[var(--ap-ink-muted)]">
                    {p.capturePct.toFixed(0)}%
                  </td>
                  <td className="px-3.5 py-3 text-right font-mono-num text-xs text-[var(--ap-ink-muted)]">
                    {fmtCompactUsd(p.fdvM * 1e6)}
                  </td>
                  <td className="px-3.5 py-3 text-right font-mono-num text-xs font-bold text-[var(--ap-ink)]">
                    {p.pf.toFixed(1)}×
                  </td>
                  <td className="px-3.5 py-3 text-right font-mono-num text-xs font-bold text-[var(--ap-emerald)]">
                    {p.ps.toFixed(1)}×
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Real-Yield Valuation Calculator */}
      <div className="ap-card p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-lg font-semibold text-[var(--ap-ink)]">
            {lang === "zh" ? "协议真实收益与 P/F · P/S 估值倍速测算器" : "Protocol Real-Yield & P/F · P/S Valuation Calculator"}
          </h2>
          <span className={`rounded-full px-3 py-1 text-xs font-bold ${valBand.cls}`}>{valBand.label}</span>
        </div>

        <div className="mt-4 grid gap-4 lg:grid-cols-12">
          <div className="grid gap-3 sm:grid-cols-2 lg:col-span-7">
            <label className="text-xs">
              <span className="font-semibold text-[var(--ap-ink-muted)]">{lang === "zh" ? "协议全流通估值 FDV ($M)" : "Protocol FDV ($M)"}</span>
              <input
                type="number"
                min="1"
                step="50"
                value={calcFdvM}
                onChange={(e) => setCalcFdvM(Math.max(1, Number(e.target.value) || 1))}
                className="font-mono-num mt-1 min-h-[40px] w-full rounded-lg border border-[var(--ap-border-strong)] bg-[var(--ap-bg)] px-3 text-sm font-semibold"
              />
            </label>
            <label className="text-xs">
              <span className="font-semibold text-[var(--ap-ink-muted)]">{lang === "zh" ? "年化总手续费 ($M)" : "Annualized Fees ($M)"}</span>
              <input
                type="number"
                min="1"
                step="10"
                value={calcAnnFeesM}
                onChange={(e) => setCalcAnnFeesM(Math.max(0.1, Number(e.target.value) || 0.1))}
                className="font-mono-num mt-1 min-h-[40px] w-full rounded-lg border border-[var(--ap-border-strong)] bg-[var(--ap-bg)] px-3 text-sm font-semibold"
              />
            </label>
            <label className="text-xs">
              <span className="flex justify-between font-semibold text-[var(--ap-ink-muted)]">
                <span>{lang === "zh" ? "协议收入留存率 Take Rate" : "Protocol Take Rate"}</span>
                <span className="font-mono-num text-[var(--ap-ink)]">{takeRatePct}%</span>
              </span>
              <input
                type="range"
                min="5"
                max="100"
                value={takeRatePct}
                onChange={(e) => setTakeRatePct(Number(e.target.value))}
                className="mt-2 w-full accent-[var(--ap-ink)]"
              />
            </label>
            <label className="text-xs">
              <span className="flex justify-between font-semibold text-[var(--ap-ink-muted)]">
                <span>{lang === "zh" ? "代币质押/回购分红比" : "Holder Buyback / Yield Share"}</span>
                <span className="font-mono-num text-[var(--ap-emerald)]">{holderSharePct}%</span>
              </span>
              <input
                type="range"
                min="0"
                max="100"
                value={holderSharePct}
                onChange={(e) => setHolderSharePct(Number(e.target.value))}
                className="mt-2 w-full accent-[var(--ap-emerald)]"
              />
            </label>
          </div>

          <div className="flex flex-col justify-between rounded-xl border border-[var(--ap-border)] bg-[var(--ap-bg)] p-4 lg:col-span-5">
            <dl className="space-y-2 text-xs">
              <div className="flex justify-between">
                <dt className="text-[var(--ap-ink-muted)]">{lang === "zh" ? "年化协议净收入" : "Annualized Protocol Revenue"}</dt>
                <dd className="font-mono-num font-bold text-[var(--ap-ink)]">${calcAnnRevM.toFixed(1)}M</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[var(--ap-ink-muted)]">{lang === "zh" ? "市费率 P/F 倍数" : "P/F Multiple"}</dt>
                <dd className="font-mono-num font-bold text-[var(--ap-ink)]">{calcPf.toFixed(2)}×</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[var(--ap-ink-muted)]">{lang === "zh" ? "市销率 P/S 倍数" : "P/S Multiple"}</dt>
                <dd className="font-mono-num font-bold text-[var(--ap-emerald)]">{calcPs.toFixed(2)}×</dd>
              </div>
              <div className="flex justify-between border-t border-[var(--ap-border)] pt-2">
                <dt className="font-semibold text-[var(--ap-ink)]">{lang === "zh" ? "隐含真实收益率 (Real Yield APR)" : "Implied Real Yield APR"}</dt>
                <dd className="font-mono-num text-sm font-bold text-[var(--ap-emerald)]">
                  {impliedRealYieldPct.toFixed(2)}%
                </dd>
              </div>
            </dl>
            <a
              href={ailgnsUrl("funds")}
              target="_blank"
              rel="noopener noreferrer"
              className="ap-btn-primary mt-4 w-full text-xs"
            >
              <BarChart3 className="h-3.5 w-3.5" />
              {lang === "zh" ? "前往 AiLGNS 生态基金与组合收益" : "Explore AiLGNS Ecosystem Funds"}
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
