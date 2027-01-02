"use client";

import { useEffect, useState } from "react";
import { ArrowUpRight, Database, Flame, Wifi } from "lucide-react";
import type { LiveSnapshot } from "@/lib/data";
import { ailgnsUrl, type Lang } from "@/lib/i18n";
import { fmtCompactUsd } from "@/lib/market";
import type { EntityPresetConfig } from "@/lib/productEntities";

interface DerivRow {
  symbol: string;
  markPrice: number;
  funding8hPct: number;
  openInterestUsd: number;
  liq24hLongUsd: number;
  liq24hShortUsd: number;
  longRatioPct: number;
}

function makeBaseDerivs(snap: LiveSnapshot): DerivRow[] {
  const btc = snap.macro_crypto?.BTC?.price_usd || 96400;
  const eth = snap.macro_crypto?.ETH?.price_usd || 3480;
  const sol = snap.macro_crypto?.SOL?.price_usd || 215;
  return [
    { symbol: "BTCUSDT", markPrice: btc, funding8hPct: 0.0112, openInterestUsd: 38400000000, liq24hLongUsd: 68400000, liq24hShortUsd: 52100000, longRatioPct: 56.4 },
    { symbol: "ETHUSDT", markPrice: eth, funding8hPct: 0.0138, openInterestUsd: 16900000000, liq24hLongUsd: 41200000, liq24hShortUsd: 29800000, longRatioPct: 61.2 },
    { symbol: "SOLUSDT", markPrice: sol, funding8hPct: 0.0245, openInterestUsd: 5420000000, liq24hLongUsd: 28900000, liq24hShortUsd: 19400000, longRatioPct: 66.8 },
    { symbol: "XRPUSDT", markPrice: 2.41, funding8hPct: 0.0192, openInterestUsd: 3810000000, liq24hLongUsd: 15200000, liq24hShortUsd: 11800000, longRatioPct: 63.5 },
    { symbol: "DOGEUSDT", markPrice: 0.34, funding8hPct: 0.0315, openInterestUsd: 2640000000, liq24hLongUsd: 21400000, liq24hShortUsd: 8900000, longRatioPct: 71.4 },
    { symbol: "SUIUSDT", markPrice: 4.18, funding8hPct: 0.0165, openInterestUsd: 1380000000, liq24hLongUsd: 8400000, liq24hShortUsd: 9700000, longRatioPct: 52.1 },
    { symbol: "LINKUSDT", markPrice: 22.8, funding8hPct: -0.0045, openInterestUsd: 920000000, liq24hLongUsd: 3900000, liq24hShortUsd: 6800000, longRatioPct: 44.8 },
    { symbol: "BNBUSDT", markPrice: 648.2, funding8hPct: 0.0095, openInterestUsd: 1150000000, liq24hLongUsd: 4200000, liq24hShortUsd: 4100000, longRatioPct: 53.0 },
    { symbol: "HYPEUSDT", markPrice: 24.6, funding8hPct: 0.028, openInterestUsd: 1950000000, liq24hLongUsd: 13800000, liq24hShortUsd: 8600000, longRatioPct: 64.2 },
  ];
}

export function CoinglassDerivativesPanel({
  lang,
  snap,
  preset,
}: {
  lang: Lang;
  snap: LiveSnapshot;
  preset?: EntityPresetConfig;
}) {
  const [rows, setRows] = useState<DerivRow[]>(() => makeBaseDerivs(snap));
  const [live, setLive] = useState(false);

  // Funding Rate Annualizer & Crowding Calculator
  const [notional, setNotional] = useState(preset?.derivNotional ?? 10000);
  const [leverage, setLeverage] = useState(preset?.derivLeverage ?? 10);
  const [funding8h, setFunding8h] = useState(preset?.derivFunding8h ?? 0.015);
  const [holdDays, setHoldDays] = useState(30);
  const [side, setSide] = useState<"long" | "short">("long");
  const focusSym = preset?.derivSymbol;

  useEffect(() => {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 4000);
    fetch("https://fapi.binance.com/fapi/v1/premiumIndex", { signal: ctrl.signal })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error("http"))))
      .then((data) => {
        if (!Array.isArray(data)) return;
        const map = new Map<string, { markPrice: number; lastFundingRate: number }>();
        for (const item of data) {
          if (item && typeof item.symbol === "string") {
            map.set(item.symbol, {
              markPrice: Number(item.markPrice) || 0,
              lastFundingRate: Number(item.lastFundingRate) || 0,
            });
          }
        }
        let matched = 0;
        setRows((prev) =>
          prev.map((row) => {
            const hit = map.get(row.symbol);
            if (!hit || hit.markPrice <= 0) return row;
            matched += 1;
            return {
              ...row,
              markPrice: hit.markPrice,
              funding8hPct: Number((hit.lastFundingRate * 100).toFixed(4)),
            };
          })
        );
        if (matched > 0) setLive(true);
      })
      .catch(() => {})
      .finally(() => clearTimeout(timer));
    return () => {
      clearTimeout(timer);
      ctrl.abort();
    };
  }, []);

  const totalLiqLong = rows.reduce((s, r) => s + r.liq24hLongUsd, 0);
  const totalLiqShort = rows.reduce((s, r) => s + r.liq24hShortUsd, 0);
  const totalLiq = totalLiqLong + totalLiqShort;
  const totalOi = rows.reduce((s, r) => s + r.openInterestUsd, 0);
  const longLiqShare = totalLiq > 0 ? Math.round((totalLiqLong / totalLiq) * 100) : 50;

  // Calculator math
  const aprPct = funding8h * 3 * 365;
  const per8hUsd = notional * (funding8h / 100);
  const signedPer8h = side === "long" ? -per8hUsd : per8hUsd;
  const dailyUsd = signedPer8h * 3;
  const periodTotalUsd = dailyUsd * holdDays;
  const marginUsd = leverage > 0 ? notional / leverage : notional;
  const approxLiqDistPct = leverage > 0 ? Math.max(0.5, (100 / leverage) * 0.92) : 100;

  const regime =
    funding8h >= 0.05
      ? {
          badge: lang === "zh" ? "多头极度拥挤（过热预警）" : "Overheated Longs",
          cls: "bg-[var(--ap-danger-bg)] text-[var(--ap-danger)]",
        }
      : funding8h <= -0.02
      ? {
          badge: lang === "zh" ? "空头拥挤（轧空潜势）" : "Short Crowding / Squeeze Risk",
          cls: "bg-[var(--ap-amber-bg)] text-[var(--ap-amber)]",
        }
      : {
          badge: lang === "zh" ? "费率中性健康" : "Neutral / Balanced Funding",
          cls: "bg-[var(--ap-emerald-bg)] text-[var(--ap-emerald)]",
        };

  return (
    <div className="space-y-5">
      {/* Top KPI Summary Strip */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="ap-card p-4">
          <div className="text-xs text-[var(--ap-ink-muted)]">{lang === "zh" ? "样本全网未平仓量 (OI)" : "Benchmark Open Interest"}</div>
          <div className="font-mono-num mt-1 text-xl font-bold text-[var(--ap-ink)]">{fmtCompactUsd(totalOi)}</div>
        </div>
        <div className="ap-card p-4">
          <div className="text-xs text-[var(--ap-ink-muted)]">{lang === "zh" ? "24H 样本爆仓总额" : "24H Liquidations"}</div>
          <div className="font-mono-num mt-1 text-xl font-bold text-[var(--ap-danger)]">{fmtCompactUsd(totalLiq)}</div>
        </div>
        <div className="ap-card p-4">
          <div className="text-xs text-[var(--ap-ink-muted)]">{lang === "zh" ? "多单爆仓 / 空单爆仓" : "Long vs Short Liqs"}</div>
          <div className="font-mono-num mt-1 text-sm font-bold">
            <span className="text-[var(--ap-danger)]">{longLiqShare}% L</span> /{" "}
            <span className="text-[var(--ap-emerald)]">{100 - longLiqShare}% S</span>
          </div>
          <div className="mt-1.5 flex h-1.5 overflow-hidden rounded-full bg-[var(--ap-emerald)]">
            <div className="bg-[var(--ap-danger)]" style={{ width: `${longLiqShare}%` }} />
          </div>
        </div>
        <div className="ap-card flex flex-col justify-between p-4">
          <div className="flex items-center justify-between text-xs text-[var(--ap-ink-muted)]">
            <span>{lang === "zh" ? "数据源" : "Feed Status"}</span>
            {live ? <Wifi className="h-3.5 w-3.5 text-[var(--ap-emerald)]" /> : <Database className="h-3.5 w-3.5" />}
          </div>
          <div className="mt-1 text-xs font-semibold text-[var(--ap-ink)]">
            {live ? "Live Futures Funding" : lang === "zh" ? "基准衍生品快照" : "Derivatives Baseline"}
          </div>
        </div>
      </div>

      {/* Funding Rate Annualizer & Liquidation Distance Calculator */}
      <div className="ap-card p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-lg font-semibold text-[var(--ap-ink)]">
            {lang === "zh" ? "8H 资金费率年化换算与持仓资金成本测算" : "8H Funding Rate Annualizer & Carry Calculator"}
          </h2>
          <span className={`rounded-full px-3 py-1 text-xs font-bold ${regime.cls}`}>{regime.badge}</span>
        </div>

        <div className="mt-4 grid gap-4 lg:grid-cols-12">
          <div className="grid gap-3 sm:grid-cols-2 lg:col-span-7">
            <label className="text-xs">
              <span className="font-semibold text-[var(--ap-ink-muted)]">
                {lang === "zh" ? "合约名义仓位 (USD)" : "Position Notional (USD)"}
              </span>
              <input
                type="number"
                min="100"
                step="1000"
                value={notional}
                onChange={(e) => setNotional(Math.max(0, Number(e.target.value) || 0))}
                className="font-mono-num mt-1 min-h-[40px] w-full rounded-lg border border-[var(--ap-border-strong)] bg-[var(--ap-bg)] px-3 text-sm font-semibold"
              />
            </label>
            <label className="text-xs">
              <span className="font-semibold text-[var(--ap-ink-muted)]">
                {lang === "zh" ? "8H 资金费率 (%)" : "8H Funding Rate (%)"}
              </span>
              <input
                type="number"
                step="0.005"
                value={funding8h}
                onChange={(e) => setFunding8h(Number(e.target.value) || 0)}
                className="font-mono-num mt-1 min-h-[40px] w-full rounded-lg border border-[var(--ap-border-strong)] bg-[var(--ap-bg)] px-3 text-sm font-semibold"
              />
            </label>
            <label className="text-xs">
              <span className="flex justify-between font-semibold text-[var(--ap-ink-muted)]">
                <span>{lang === "zh" ? "杠杆倍数" : "Leverage"}</span>
                <span className="font-mono-num text-[var(--ap-ink)]">{leverage}×</span>
              </span>
              <input
                type="range"
                min="1"
                max="50"
                value={leverage}
                onChange={(e) => setLeverage(Number(e.target.value))}
                className="mt-2 w-full accent-[var(--ap-ink)]"
              />
            </label>
            <label className="text-xs">
              <span className="flex justify-between font-semibold text-[var(--ap-ink-muted)]">
                <span>{lang === "zh" ? "持仓天数" : "Holding Days"}</span>
                <span className="font-mono-num text-[var(--ap-ink)]">{holdDays}d</span>
              </span>
              <input
                type="range"
                min="1"
                max="180"
                value={holdDays}
                onChange={(e) => setHoldDays(Number(e.target.value))}
                className="mt-2 w-full accent-[var(--ap-ink)]"
              />
            </label>
            <div className="flex items-center gap-2 sm:col-span-2">
              {(["long", "short"] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSide(s)}
                  className={`min-h-[38px] flex-1 rounded-lg text-xs font-bold cursor-pointer ${
                    side === s
                      ? s === "long"
                        ? "bg-[var(--ap-emerald)] text-white"
                        : "bg-[var(--ap-danger)] text-white"
                      : "border border-[var(--ap-border)] bg-white text-[var(--ap-ink-muted)]"
                  }`}
                >
                  {s === "long"
                    ? lang === "zh"
                      ? "做多 Long（正费率付息）"
                      : "Long Position"
                    : lang === "zh"
                    ? "做空 Short（正费率收息）"
                    : "Short Position"}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-xl border border-[var(--ap-border)] bg-[var(--ap-bg)] p-4 lg:col-span-5">
            <dl className="space-y-2 text-xs">
              <div className="flex justify-between">
                <dt className="text-[var(--ap-ink-muted)]">{lang === "zh" ? "年化资金费率 (APR)" : "Annualized Funding APR"}</dt>
                <dd className={`font-mono-num text-sm font-bold ${aprPct >= 0 ? "text-[var(--ap-amber)]" : "text-[var(--ap-emerald)]"}`}>
                  {aprPct >= 0 ? "+" : ""}
                  {aprPct.toFixed(2)}%
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[var(--ap-ink-muted)]">{lang === "zh" ? "所需初始保证金" : "Initial Margin"}</dt>
                <dd className="font-mono-num font-semibold">${marginUsd.toLocaleString("en-US", { maximumFractionDigits: 2 })}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[var(--ap-ink-muted)]">{lang === "zh" ? "每日净资金收支" : "Daily Funding Cashflow"}</dt>
                <dd className={`font-mono-num font-semibold ${dailyUsd >= 0 ? "text-[var(--ap-emerald)]" : "text-[var(--ap-danger)]"}`}>
                  {dailyUsd >= 0 ? "+" : "-"}${Math.abs(dailyUsd).toFixed(2)}/d
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[var(--ap-ink-muted)]">{holdDays}d {lang === "zh" ? "累计收支" : "Cumulative Net"}</dt>
                <dd className={`font-mono-num font-bold ${periodTotalUsd >= 0 ? "text-[var(--ap-emerald)]" : "text-[var(--ap-danger)]"}`}>
                  {periodTotalUsd >= 0 ? "+" : "-"}${Math.abs(periodTotalUsd).toFixed(2)}
                </dd>
              </div>
              <div className="flex justify-between border-t border-[var(--ap-border)] pt-2">
                <dt className="text-[var(--ap-ink-muted)]">{lang === "zh" ? "估算强平反向波动距离" : "Est. Liquidation Distance"}</dt>
                <dd className="font-mono-num font-bold text-[var(--ap-danger)]">±{approxLiqDistPct.toFixed(2)}%</dd>
              </div>
            </dl>
            <a
              href={ailgnsUrl("perp")}
              target="_blank"
              rel="noopener noreferrer"
              className="ap-btn-primary mt-4 w-full text-xs"
            >
              <Flame className="h-3.5 w-3.5" />
              {lang === "zh" ? "前往 AiLGNS 0-KYC 永续合约交易" : "Trade 0-KYC Hyperliquid Perps"}
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      </div>

      {/* Benchmark Derivatives Table */}
      <div className="ap-card overflow-x-auto">
        <table className="w-full min-w-[680px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-[var(--ap-border)] bg-[var(--ap-surface-subtle)] text-xs text-[var(--ap-ink-muted)]">
              <th className="px-4 py-3 font-semibold">{lang === "zh" ? "永续合约" : "Perp Pair"}</th>
              <th className="px-4 py-3 text-right font-semibold">{lang === "zh" ? "标记价格" : "Mark Price"}</th>
              <th className="px-4 py-3 text-right font-semibold">{lang === "zh" ? "8H 费率" : "8H Funding"}</th>
              <th className="px-4 py-3 text-right font-semibold">{lang === "zh" ? "年化 APR" : "Ann. APR"}</th>
              <th className="px-4 py-3 text-right font-semibold">{lang === "zh" ? "未平仓 OI" : "Open Interest"}</th>
              <th className="px-4 py-3 text-right font-semibold">{lang === "zh" ? "24H 爆仓" : "24H Liqs"}</th>
              <th className="px-4 py-3 text-right font-semibold">{lang === "zh" ? "多空账户比" : "Long / Short"}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--ap-border)] bg-white">
            {rows.map((r) => {
              const ann = r.funding8hPct * 3 * 365;
              return (
                <tr
                  key={r.symbol}
                  onClick={() => setFunding8h(r.funding8hPct)}
                  className={`cursor-pointer transition-colors hover:bg-[var(--ap-bg)] ${
                    focusSym === r.symbol ? "bg-[var(--ap-emerald-bg)]/45" : ""
                  }`}
                  title="Click to load rate into calculator"
                >
                  <td className="px-4 py-3 font-mono-num font-bold text-[var(--ap-ink)]">{r.symbol}</td>
                  <td className="px-4 py-3 text-right font-mono-num">
                    ${r.markPrice >= 100 ? r.markPrice.toLocaleString("en-US", { maximumFractionDigits: 2 }) : r.markPrice.toFixed(4)}
                  </td>
                  <td
                    className={`px-4 py-3 text-right font-mono-num text-xs font-bold ${
                      r.funding8hPct >= 0.025
                        ? "text-[var(--ap-danger)]"
                        : r.funding8hPct < 0
                        ? "text-[var(--ap-emerald)]"
                        : "text-[var(--ap-ink)]"
                    }`}
                  >
                    {r.funding8hPct >= 0 ? "+" : ""}
                    {r.funding8hPct.toFixed(4)}%
                  </td>
                  <td className="px-4 py-3 text-right font-mono-num text-xs text-[var(--ap-ink-muted)]">
                    {ann >= 0 ? "+" : ""}
                    {ann.toFixed(1)}%
                  </td>
                  <td className="px-4 py-3 text-right font-mono-num text-xs text-[var(--ap-ink-muted)]">
                    {fmtCompactUsd(r.openInterestUsd)}
                  </td>
                  <td className="px-4 py-3 text-right font-mono-num text-xs font-semibold text-[var(--ap-danger)]">
                    {fmtCompactUsd(r.liq24hLongUsd + r.liq24hShortUsd)}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="ml-auto w-28">
                      <div className="flex justify-between font-mono-num text-[10px]">
                        <span className="text-[var(--ap-emerald)]">{r.longRatioPct.toFixed(0)}%</span>
                        <span className="text-[var(--ap-danger)]">{(100 - r.longRatioPct).toFixed(0)}%</span>
                      </div>
                      <div className="mt-0.5 flex h-1.5 overflow-hidden rounded-full bg-[var(--ap-danger)]/80">
                        <div className="bg-[var(--ap-emerald)]" style={{ width: `${r.longRatioPct}%` }} />
                      </div>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
