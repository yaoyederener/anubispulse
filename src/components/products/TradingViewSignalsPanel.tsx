"use client";

import { useState } from "react";
import { ArrowUpRight, LineChart } from "lucide-react";
import type { LiveSnapshot } from "@/lib/data";
import { ailgnsUrl, type Lang } from "@/lib/i18n";
import type { EntityPresetConfig } from "@/lib/productEntities";

type PivotMethod = "classic" | "fibonacci" | "woodie" | "camarilla";

interface AssetPreset {
  sym: string;
  high: number;
  low: number;
  close: number;
  rsi: number;
  macdHist: number;
  bbPct: number;
  emaAbove: boolean;
}

function fmtPx(v: number): string {
  if (!Number.isFinite(v)) return "0";
  if (Math.abs(v) >= 1000) return v.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  if (Math.abs(v) >= 1) return v.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 4 });
  return v.toFixed(6);
}

export function TradingViewSignalsPanel({
  lang,
  snap,
  preset,
}: {
  lang: Lang;
  snap: LiveSnapshot;
  preset?: EntityPresetConfig;
}) {
  const btc = snap.macro_crypto?.BTC?.price_usd || 96400;
  const eth = snap.macro_crypto?.ETH?.price_usd || 3480;
  const sol = snap.macro_crypto?.SOL?.price_usd || 215;

  const presets: AssetPreset[] = [
    { sym: "BTC", high: Number((btc * 1.032).toFixed(2)), low: Number((btc * 0.968).toFixed(2)), close: btc, rsi: 58, macdHist: 120, bbPct: 68, emaAbove: true },
    { sym: "ETH", high: Number((eth * 1.038).toFixed(2)), low: Number((eth * 0.964).toFixed(2)), close: eth, rsi: 52, macdHist: 12, bbPct: 54, emaAbove: true },
    { sym: "SOL", high: Number((sol * 1.055).toFixed(2)), low: Number((sol * 0.952).toFixed(2)), close: sol, rsi: 66, macdHist: 2.8, bbPct: 78, emaAbove: true },
    {
      sym: "AiLGNS",
      high: Number((snap.anubis.ailgns_price_dai * 1.022).toFixed(2)),
      low: Number((snap.anubis.ailgns_price_dai * 0.981).toFixed(2)),
      close: snap.anubis.ailgns_price_dai,
      rsi: 62,
      macdHist: 4.5,
      bbPct: 72,
      emaAbove: true,
    },
    {
      sym: "LGNS",
      high: Number((snap.anubis.lgns_price_dai * 1.028).toFixed(6)),
      low: Number((snap.anubis.lgns_price_dai * 0.975).toFixed(6)),
      close: snap.anubis.lgns_price_dai,
      rsi: 55,
      macdHist: 0.0008,
      bbPct: 60,
      emaAbove: true,
    },
  ];

  const initAsset =
    presets.find((p) => p.sym === preset?.tvAssetSym) ?? presets[0];

  const [high, setHigh] = useState(initAsset.high);
  const [low, setLow] = useState(initAsset.low);
  const [close, setClose] = useState(initAsset.close);
  const [method, setMethod] = useState<PivotMethod>(preset?.tvMethod ?? "classic");
  const [rsi, setRsi] = useState(preset?.tvRsi ?? initAsset.rsi);
  const [macdHist, setMacdHist] = useState(preset?.tvMacdHist ?? initAsset.macdHist);
  const [bbPct, setBbPct] = useState(preset?.tvBbPct ?? initAsset.bbPct);
  const [emaAbove, setEmaAbove] = useState(preset?.tvEmaAbove ?? initAsset.emaAbove);

  function applyPreset(p: AssetPreset) {
    setHigh(p.high);
    setLow(p.low);
    setClose(p.close);
    setRsi(p.rsi);
    setMacdHist(p.macdHist);
    setBbPct(p.bbPct);
    setEmaAbove(p.emaAbove);
  }

  const h = Math.max(high, low);
  const l = Math.min(high, low);
  const c = close;
  const range = Math.max(0.000001, h - l);

  let P = (h + l + c) / 3;
  let R1 = 2 * P - l;
  let S1 = 2 * P - h;
  let R2 = P + range;
  let S2 = P - range;
  let R3 = h + 2 * (P - l);
  let S3 = l - 2 * (h - P);

  if (method === "fibonacci") {
    R1 = P + 0.382 * range;
    R2 = P + 0.618 * range;
    R3 = P + 1.0 * range;
    S1 = P - 0.382 * range;
    S2 = P - 0.618 * range;
    S3 = P - 1.0 * range;
  } else if (method === "woodie") {
    P = (h + l + 2 * c) / 4;
    R1 = 2 * P - l;
    S1 = 2 * P - h;
    R2 = P + range;
    S2 = P - range;
    R3 = h + 2 * (P - l);
    S3 = l - 2 * (h - P);
  } else if (method === "camarilla") {
    P = (h + l + c) / 3;
    R1 = c + (range * 1.1) / 12;
    R2 = c + (range * 1.1) / 6;
    R3 = c + (range * 1.1) / 4;
    S1 = c - (range * 1.1) / 12;
    S2 = c - (range * 1.1) / 6;
    S3 = c - (range * 1.1) / 4;
  }

  // Multi-indicator signal score (-4 to +4)
  const rsiSignal = rsi >= 70 ? -1 : rsi >= 55 ? 1 : rsi <= 30 ? 1 : rsi <= 45 ? -1 : 0;
  const macdSignal = macdHist > 0 ? 1 : macdHist < 0 ? -1 : 0;
  const bbSignal = bbPct > 85 ? -1 : bbPct >= 55 ? 1 : bbPct < 15 ? 1 : bbPct <= 45 ? -1 : 0;
  const emaSignal = emaAbove ? 1 : -1;
  const pivotSignal = c >= P ? 1 : -1;
  const composite = rsiSignal + macdSignal + bbSignal + emaSignal + pivotSignal; // -5..+5

  const verdict =
    composite >= 3
      ? { label: lang === "zh" ? "强力看多 (Strong Buy)" : "Strong Buy", cls: "bg-[var(--ap-emerald)] text-white" }
      : composite >= 1
      ? { label: lang === "zh" ? "偏多震荡 (Buy)" : "Buy", cls: "bg-[var(--ap-emerald-bg)] text-[var(--ap-emerald)]" }
      : composite <= -3
      ? { label: lang === "zh" ? "强力看空 (Strong Sell)" : "Strong Sell", cls: "bg-[var(--ap-danger)] text-white" }
      : composite <= -1
      ? { label: lang === "zh" ? "偏空承压 (Sell)" : "Sell", cls: "bg-[var(--ap-danger-bg)] text-[var(--ap-danger)]" }
      : { label: lang === "zh" ? "中性观望 (Neutral)" : "Neutral", cls: "bg-[var(--ap-surface-subtle)] text-[var(--ap-ink)]" };

  const ladder = [
    { key: "R3", val: R3, kind: "res" },
    { key: "R2", val: R2, kind: "res" },
    { key: "R1", val: R1, kind: "res" },
    { key: "Pivot (P)", val: P, kind: "piv" },
    { key: "S1", val: S1, kind: "sup" },
    { key: "S2", val: S2, kind: "sup" },
    { key: "S3", val: S3, kind: "sup" },
  ];

  const rrLong = c > S1 ? ((R1 - c) / Math.max(0.000001, c - S1)).toFixed(2) : "—";

  return (
    <div className="space-y-5">
      {/* Quick Presets */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-semibold text-[var(--ap-ink-muted)]">
          {lang === "zh" ? "一键载入资产:" : "Asset preset:"}
        </span>
        {presets.map((p) => (
          <button
            key={p.sym}
            type="button"
            onClick={() => applyPreset(p)}
            className="min-h-[34px] rounded-lg border border-[var(--ap-border-strong)] bg-white px-3 font-mono-num text-xs font-bold text-[var(--ap-ink)] hover:border-[var(--ap-ink)] cursor-pointer"
          >
            {p.sym}
          </button>
        ))}
      </div>

      <div className="grid gap-5 lg:grid-cols-12">
        {/* Left: OHLC + Oscillators Inputs */}
        <div className="ap-card space-y-4 p-5 lg:col-span-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-lg font-semibold text-[var(--ap-ink)]">
              {lang === "zh" ? "K 线高低收与指标输入" : "OHLC & Oscillator Inputs"}
            </h2>
            <div className="flex rounded-lg border border-[var(--ap-border)] bg-[var(--ap-bg)] p-0.5 text-[11px]">
              {(["classic", "fibonacci", "woodie", "camarilla"] as PivotMethod[]).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMethod(m)}
                  className={`rounded px-2 py-1 font-semibold capitalize cursor-pointer ${
                    method === m ? "bg-[var(--ap-ink)] text-white" : "text-[var(--ap-ink-muted)]"
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <label className="text-xs">
              <span className="font-semibold text-[var(--ap-ink-muted)]">{lang === "zh" ? "最高价 High" : "High (H)"}</span>
              <input
                type="number"
                step="any"
                value={high}
                onChange={(e) => setHigh(Number(e.target.value) || 0)}
                className="font-mono-num mt-1 min-h-[40px] w-full rounded-lg border border-[var(--ap-border-strong)] bg-[var(--ap-bg)] px-3 text-sm font-semibold"
              />
            </label>
            <label className="text-xs">
              <span className="font-semibold text-[var(--ap-ink-muted)]">{lang === "zh" ? "最低价 Low" : "Low (L)"}</span>
              <input
                type="number"
                step="any"
                value={low}
                onChange={(e) => setLow(Number(e.target.value) || 0)}
                className="font-mono-num mt-1 min-h-[40px] w-full rounded-lg border border-[var(--ap-border-strong)] bg-[var(--ap-bg)] px-3 text-sm font-semibold"
              />
            </label>
            <label className="text-xs">
              <span className="font-semibold text-[var(--ap-ink-muted)]">{lang === "zh" ? "收盘/现价 Close" : "Close (C)"}</span>
              <input
                type="number"
                step="any"
                value={close}
                onChange={(e) => setClose(Number(e.target.value) || 0)}
                className="font-mono-num mt-1 min-h-[40px] w-full rounded-lg border border-[var(--ap-border-strong)] bg-[var(--ap-bg)] px-3 text-sm font-semibold"
              />
            </label>
          </div>

          <div className="space-y-3 border-t border-[var(--ap-border)] pt-4">
            <label className="block text-xs">
              <span className="flex justify-between font-semibold text-[var(--ap-ink-muted)]">
                <span>RSI (14)</span>
                <span className="font-mono-num text-[var(--ap-ink)]">
                  {rsi} ({rsi >= 70 ? "Overbought" : rsi <= 30 ? "Oversold" : "Normal"})
                </span>
              </span>
              <input
                type="range"
                min="5"
                max="95"
                value={rsi}
                onChange={(e) => setRsi(Number(e.target.value))}
                className="mt-1.5 w-full accent-[var(--ap-ink)]"
              />
            </label>

            <label className="block text-xs">
              <span className="flex justify-between font-semibold text-[var(--ap-ink-muted)]">
                <span>{lang === "zh" ? "布林带位置 Bollinger %B" : "Bollinger Band %B"}</span>
                <span className="font-mono-num text-[var(--ap-ink)]">{bbPct}%</span>
              </span>
              <input
                type="range"
                min="0"
                max="100"
                value={bbPct}
                onChange={(e) => setBbPct(Number(e.target.value))}
                className="mt-1.5 w-full accent-[var(--ap-emerald)]"
              />
            </label>

            <div className="grid gap-3 sm:grid-cols-2">
              <label className="text-xs">
                <span className="font-semibold text-[var(--ap-ink-muted)]">MACD Histogram</span>
                <input
                  type="number"
                  step="any"
                  value={macdHist}
                  onChange={(e) => setMacdHist(Number(e.target.value) || 0)}
                  className="font-mono-num mt-1 min-h-[38px] w-full rounded-lg border border-[var(--ap-border-strong)] bg-[var(--ap-bg)] px-3 text-xs font-semibold"
                />
              </label>
              <label className="flex items-center gap-2 self-end rounded-lg border border-[var(--ap-border)] bg-[var(--ap-bg)] px-3 min-h-[38px] text-xs font-semibold cursor-pointer">
                <input type="checkbox" checked={emaAbove} onChange={(e) => setEmaAbove(e.target.checked)} />
                {lang === "zh" ? "价格位于 EMA20 / EMA50 上方" : "Price > EMA20 / EMA50"}
              </label>
            </div>
          </div>

          {/* Composite Trend Verdict */}
          <div className="rounded-xl border border-[var(--ap-border)] bg-[var(--ap-bg)] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[var(--ap-ink-muted)]">
                {lang === "zh" ? "多指标综合趋势判定" : "Composite Technical Signal"}
              </span>
              <span className={`rounded-full px-3 py-1 text-xs font-bold ${verdict.cls}`}>
                {verdict.label}
              </span>
            </div>
            <div className="mt-2.5 flex flex-wrap gap-3 font-mono-num text-[11px] text-[var(--ap-ink-muted)]">
              <span>Score: {composite >= 0 ? `+${composite}` : composite} / 5</span>
              <span>S1→R1 R:R: {rrLong}×</span>
              <span>Range: {fmtPx(range)}</span>
            </div>
          </div>
        </div>

        {/* Right: Pivot Ladder Output */}
        <div className="ap-card flex flex-col justify-between p-5 lg:col-span-6">
          <div>
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-semibold text-[var(--ap-ink)]">
                {lang === "zh" ? "R1–R3 阻力位与 S1–S3 支撑位矩阵" : "Pivot Resistance & Support Ladder"}
              </h2>
              <span className="rounded bg-[var(--ap-surface-subtle)] px-2 py-0.5 font-mono-num text-xs font-semibold uppercase text-[var(--ap-ink-muted)]">
                {method}
              </span>
            </div>

            <div className="mt-4 space-y-2">
              {ladder.map((row) => {
                const distPct = c > 0 ? ((row.val - c) / c) * 100 : 0;
                const badgeCls =
                  row.kind === "res"
                    ? "bg-[var(--ap-danger-bg)] text-[var(--ap-danger)]"
                    : row.kind === "sup"
                    ? "bg-[var(--ap-emerald-bg)] text-[var(--ap-emerald)]"
                    : "bg-[var(--ap-ink)] text-white";
                return (
                  <div
                    key={row.key}
                    className={`flex items-center justify-between rounded-xl border px-4 py-2.5 ${
                      row.kind === "piv"
                        ? "border-[var(--ap-ink)] bg-[var(--ap-surface-subtle)]"
                        : "border-[var(--ap-border)] bg-white"
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <span className={`rounded px-2 py-0.5 font-mono-num text-xs font-bold ${badgeCls}`}>
                        {row.key}
                      </span>
                      <span className="text-xs text-[var(--ap-ink-muted)]">
                        {row.kind === "res"
                          ? lang === "zh"
                            ? "阻力位"
                            : "Resistance"
                          : row.kind === "sup"
                          ? lang === "zh"
                            ? "支撑位"
                            : "Support"
                          : lang === "zh"
                          ? "多空分水岭"
                          : "Central Pivot"}
                      </span>
                    </div>
                    <div className="text-right font-mono-num">
                      <div className="text-sm font-bold text-[var(--ap-ink)]">${fmtPx(row.val)}</div>
                      <div
                        className={`text-[11px] font-semibold ${
                          distPct >= 0 ? "text-[var(--ap-emerald)]" : "text-[var(--ap-danger)]"
                        }`}
                      >
                        {distPct >= 0 ? "+" : ""}
                        {distPct.toFixed(2)}%
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <a
            href={ailgnsUrl("perp")}
            target="_blank"
            rel="noopener noreferrer"
            className="ap-btn-primary mt-5 w-full text-xs"
          >
            <LineChart className="h-4 w-4" />
            {lang === "zh" ? "用算出的支撑阻力位去 AiLGNS 0-KYC 永续挂单" : "Execute Pivot Levels on AiLGNS Perps"}
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    </div>
  );
}
