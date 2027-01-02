"use client";

import { useEffect, useState } from "react";
import { ArrowUpRight, Database, Flame, TrendingUp, Wifi } from "lucide-react";
import { ailgnsUrl, type Lang } from "@/lib/i18n";
import type { EntityPresetConfig } from "@/lib/productEntities";

interface FngEntry {
  value: number;
  label: string;
  dayLabel: string;
}

interface SectorItem {
  id: string;
  name: Record<Lang, string>;
  leaders: string;
  perf24h: number;
  perf7d: number;
  perf30d: number;
  volumeShare: number;
}

const FALLBACK_FNG: FngEntry[] = [
  { value: 64, label: "Greed", dayLabel: "Today" },
  { value: 61, label: "Greed", dayLabel: "D-1" },
  { value: 57, label: "Greed", dayLabel: "D-2" },
  { value: 53, label: "Neutral", dayLabel: "D-3" },
  { value: 49, label: "Neutral", dayLabel: "D-4" },
  { value: 46, label: "Neutral", dayLabel: "D-5" },
  { value: 52, label: "Neutral", dayLabel: "D-6" },
];

const SECTORS: SectorItem[] = [
  {
    id: "ai",
    name: { zh: "AI 与去中心化算力", en: "AI & DePIN", ko: "AI · DePIN", hi: "AI और DePIN" },
    leaders: "TAO · RENDER · FET",
    perf24h: 5.42,
    perf7d: 14.8,
    perf30d: 26.5,
    volumeShare: 14.2,
  },
  {
    id: "anubis",
    name: { zh: "Anubis 6714 生态", en: "Anubis 6714 Ecosystem", ko: "Anubis 6714 생태계", hi: "Anubis 6714 इकोसिस्टम" },
    leaders: "AiLGNS · LGNS · gLGNS",
    perf24h: 1.48,
    perf7d: 4.12,
    perf30d: 11.4,
    volumeShare: 6.8,
  },
  {
    id: "rwa",
    name: { zh: "RWA 与链上美股", en: "RWA & Tokenized Stocks", ko: "RWA · 온체인 미국주식", hi: "RWA और यूएस स्टॉक्स" },
    leaders: "ONDO · LINK · NVDAx",
    perf24h: 3.15,
    perf7d: 8.6,
    perf30d: 19.2,
    volumeShare: 9.5,
  },
  {
    id: "defi",
    name: { zh: "DeFi 与链上永续", en: "DeFi & Perps DEX", ko: "DeFi · 무기한 선물", hi: "DeFi और पर्प्स" },
    leaders: "HYPE · AAVE · UNI",
    perf24h: 2.86,
    perf7d: 7.3,
    perf30d: 15.8,
    volumeShare: 18.4,
  },
  {
    id: "l1",
    name: { zh: "公链 Layer 1 蓝筹", en: "Layer 1 Bluechips", ko: "레이어1 블루칩", hi: "लेयर 1 ब्लूचिप" },
    leaders: "BTC · ETH · SOL · BNB",
    perf24h: 1.94,
    perf7d: 5.1,
    perf30d: 9.7,
    volumeShare: 36.1,
  },
  {
    id: "l2",
    name: { zh: "以太坊 Layer 2", en: "Ethereum Layer 2", ko: "이더리움 레이어2", hi: "एथेरियम लेयर 2" },
    leaders: "ARB · OP · BASE",
    perf24h: 0.78,
    perf7d: 2.4,
    perf30d: 4.1,
    volumeShare: 5.4,
  },
  {
    id: "meme",
    name: { zh: "高波动 Meme 板块", en: "High-Beta Memecoins", ko: "고변동 밈코인", hi: "मीमकॉइन्स" },
    leaders: "DOGE · PEPE · WIF",
    perf24h: -2.65,
    perf7d: -4.2,
    perf30d: 12.6,
    volumeShare: 7.2,
  },
  {
    id: "stable",
    name: { zh: "稳定币与结算层", en: "Stablecoins & Pegs", ko: "스테이블코인", hi: "स्टेबलकॉइन" },
    leaders: "USDT · USDC · DAI",
    perf24h: 0.01,
    perf7d: 0.02,
    perf30d: 0.04,
    volumeShare: 2.4,
  },
];

function classifyZone(val: number, lang: Lang): { name: string; color: string; advice: string } {
  if (val < 25) {
    return {
      name: lang === "zh" ? "极度恐慌" : lang === "ko" ? "극단적 공포" : lang === "hi" ? "अत्यधिक डर" : "Extreme Fear",
      color: "#b91c1c",
      advice:
        lang === "zh"
          ? "流动性恐慌出清区间：避免在 DEX 恐慌割肉承受滑点与卖出税，可分批用 OTC 挂限价单承接筹码。"
          : "Capitulation zone: avoid panic DEX selling into high slippage; use staggered 0% maker OTC limit orders.",
    };
  }
  if (val < 45) {
    return {
      name: lang === "zh" ? "恐慌偏谨慎" : lang === "ko" ? "공포" : lang === "hi" ? "डर" : "Fear",
      color: "#c2410c",
      advice:
        lang === "zh"
          ? "情绪偏冷：主流资金趋向保守，关注强基本面协议与高 TVL 池子防御仓位。"
          : "Cautious tape: capital rotates toward high-TVL pools and deep liquidity benchmarks.",
    };
  }
  if (val <= 55) {
    return {
      name: lang === "zh" ? "中性平衡" : lang === "ko" ? "중립" : lang === "hi" ? "न्यूट्रल" : "Neutral",
      color: "#475569",
      advice:
        lang === "zh"
          ? "多空均衡：适合按技术关键位与板块轮动节奏择优调仓，不盲目加杠杆。"
          : "Balanced positioning: focus on sector rotation strength and disciplined key-level execution.",
    };
  }
  if (val < 75) {
    return {
      name: lang === "zh" ? "贪婪升温" : lang === "ko" ? "탐욕" : lang === "hi" ? "लालच" : "Greed",
      color: "#047857",
      advice:
        lang === "zh"
          ? "资金偏好风险资产：顺势跟踪强势叙事板块，同时留意永续资金费率是否抬升，止盈优先走 0% 挂单 OTC。"
          : "Risk-on momentum: track leading narratives while monitoring funding rates; lock profits with 0% maker OTC.",
    };
  }
  return {
    name: lang === "zh" ? "极度贪婪（过热）" : lang === "ko" ? "극단적 탐욕" : lang === "hi" ? "अत्यधिक लालच" : "Extreme Greed",
    color: "#065f46",
    advice:
      lang === "zh"
        ? "杠杆与 FOMO 高度拥挤：严控追高仓位，利用 OTC 分批兑现利润并降低衍生品杠杆倍数。"
        : "Crowded FOMO zone: scale down leverage and lock in gains via non-custodial OTC limit orders.",
  };
}

export function CmcSentimentPanel({
  lang,
  preset,
}: {
  lang: Lang;
  preset?: EntityPresetConfig;
}) {
  const [fng, setFng] = useState<FngEntry[]>(FALLBACK_FNG);
  const [live, setLive] = useState(false);
  const [tf, setTf] = useState<"24h" | "7d" | "30d">(preset?.sentimentTf ?? "7d");
  const highlightId = preset?.sentimentHighlightSector;

  useEffect(() => {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 4500);
    fetch("https://api.alternative.me/fng/?limit=7", { signal: ctrl.signal })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error("http"))))
      .then((json) => {
        if (json && Array.isArray(json.data) && json.data.length > 0) {
          const parsed: FngEntry[] = json.data.slice(0, 7).map((d: Record<string, string>, idx: number) => ({
            value: Math.min(100, Math.max(0, Number(d.value) || 50)),
            label: String(d.value_classification || "Neutral"),
            dayLabel: idx === 0 ? (lang === "zh" ? "今日" : "Today") : `D-${idx}`,
          }));
          setFng(parsed);
          setLive(true);
        }
      })
      .catch(() => {})
      .finally(() => clearTimeout(timer));
    return () => {
      clearTimeout(timer);
      ctrl.abort();
    };
  }, [lang]);

  const current = fng[0] || FALLBACK_FNG[0];
  const prev = fng[1] || current;
  const weekAgo = fng[fng.length - 1] || current;
  const zone = classifyZone(current.value, lang);

  // Semi-circle needle angle: 0 -> -90deg (left), 100 -> +90deg (right)
  const angleRad = Math.PI - (current.value / 100) * Math.PI;
  const nx = 110 + 74 * Math.cos(angleRad);
  const ny = 108 - 74 * Math.sin(angleRad);

  const sortedSectors = [...SECTORS].sort((a, b) => {
    const va = tf === "24h" ? a.perf24h : tf === "7d" ? a.perf7d : a.perf30d;
    const vb = tf === "24h" ? b.perf24h : tf === "7d" ? b.perf7d : b.perf30d;
    return vb - va;
  });

  return (
    <div className="grid gap-5 lg:grid-cols-12">
      {/* Left: Fear & Greed Gauge */}
      <div className="ap-card flex flex-col justify-between p-5 lg:col-span-5">
        <div>
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-lg font-semibold text-[var(--ap-ink)]">
              {lang === "zh" ? "全网恐惧贪婪情绪仪表" : "Crypto Fear & Greed Gauge"}
            </h2>
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                live
                  ? "bg-[var(--ap-emerald-bg)] text-[var(--ap-emerald)]"
                  : "bg-[var(--ap-surface-subtle)] text-[var(--ap-ink-muted)]"
              }`}
            >
              {live ? <Wifi className="h-3 w-3" /> : <Database className="h-3 w-3" />}
              {live ? "Alternative.me Live" : "Baseline"}
            </span>
          </div>

          <div className="mt-4 flex flex-col items-center">
            <svg viewBox="0 0 220 128" className="w-full max-w-[260px]" role="img" aria-label={`Fear and Greed ${current.value}`}>
              <defs>
                <linearGradient id="fngGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#b91c1c" />
                  <stop offset="30%" stopColor="#d97706" />
                  <stop offset="55%" stopColor="#64748b" />
                  <stop offset="100%" stopColor="#047857" />
                </linearGradient>
              </defs>
              <path
                d="M 24 108 A 86 86 0 0 1 196 108"
                fill="none"
                stroke="#e4e2da"
                strokeWidth="16"
                strokeLinecap="round"
              />
              <path
                d="M 24 108 A 86 86 0 0 1 196 108"
                fill="none"
                stroke="url(#fngGrad)"
                strokeWidth="14"
                strokeLinecap="round"
              />
              <line
                x1="110"
                y1="108"
                x2={nx.toFixed(1)}
                y2={ny.toFixed(1)}
                stroke="#0f172a"
                strokeWidth="3"
                strokeLinecap="round"
              />
              <circle cx="110" cy="108" r="6" fill="#0f172a" />
              <text x="110" y="84" textAnchor="middle" className="font-mono-num fill-[#0f172a] text-3xl font-bold">
                {current.value}
              </text>
              <text x="24" y="124" textAnchor="middle" className="fill-[#64748b] text-[10px] font-semibold">
                0
              </text>
              <text x="110" y="124" textAnchor="middle" className="fill-[#64748b] text-[10px] font-semibold">
                50
              </text>
              <text x="196" y="124" textAnchor="middle" className="fill-[#64748b] text-[10px] font-semibold">
                100
              </text>
            </svg>

            <div className="mt-1 text-base font-bold" style={{ color: zone.color }}>
              {zone.name}
            </div>
            <div className="mt-2 flex items-center gap-4 text-xs text-[var(--ap-ink-muted)] font-mono-num">
              <span>{lang === "zh" ? "昨日" : "Yesterday"}: {prev.value}</span>
              <span>{lang === "zh" ? "7日前" : "7d Ago"}: {weekAgo.value}</span>
              {preset?.sentimentFocusRange ? (
                <span className="rounded bg-[var(--ap-emerald-bg)] px-2 py-0.5 font-semibold text-[var(--ap-emerald)]">
                  {preset.sentimentFocusRange}
                </span>
              ) : null}
            </div>
          </div>

          {/* 7-Day Mini Bars */}
          <div className="mt-5 grid grid-cols-7 gap-1.5 rounded-xl border border-[var(--ap-border)] bg-[var(--ap-bg)] p-3">
            {[...fng].reverse().map((d, i) => (
              <div key={`${d.dayLabel}-${i}`} className="flex flex-col items-center gap-1">
                <div className="flex h-16 w-full items-end justify-center">
                  <div
                    className="w-4 rounded-t"
                    style={{
                      height: `${Math.max(12, d.value)}%`,
                      backgroundColor: d.value >= 55 ? "#047857" : d.value < 45 ? "#b91c1c" : "#64748b",
                    }}
                  />
                </div>
                <span className="font-mono-num text-[10px] font-semibold text-[var(--ap-ink)]">{d.value}</span>
                <span className="text-[9px] text-[var(--ap-ink-subtle)]">{d.dayLabel}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-4 rounded-xl border border-[var(--ap-border)] bg-[var(--ap-surface-subtle)] p-3.5 text-xs leading-relaxed text-[var(--ap-ink-muted)]">
          <div className="mb-1 inline-flex items-center gap-1 font-bold text-[var(--ap-ink)]">
            <Flame className="h-3.5 w-3.5 text-[var(--ap-amber)]" />
            {lang === "zh" ? "当前情绪执行提示" : "Tactical Sentiment Note"}
          </div>
          <p>{zone.advice}</p>
        </div>
      </div>

      {/* Right: Sector Rotation Heat Matrix */}
      <div className="ap-card flex flex-col justify-between p-5 lg:col-span-7">
        <div>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-lg font-semibold text-[var(--ap-ink)]">
                {lang === "zh" ? "币圈热搜 8 大板块强弱轮动矩阵" : "8-Sector Crypto Capital Rotation Matrix"}
              </h2>
              <p className="mt-0.5 text-xs text-[var(--ap-ink-muted)]">
                {lang === "zh" ? "按资金动量实时排布，追踪热点板块切换节奏" : "Ranked by relative momentum across core crypto narratives"}
              </p>
            </div>
            <div className="flex items-center rounded-lg border border-[var(--ap-border)] bg-[var(--ap-bg)] p-0.5">
              {(["24h", "7d", "30d"] as const).map((w) => (
                <button
                  key={w}
                  type="button"
                  onClick={() => setTf(w)}
                  className={`min-h-[32px] rounded-md px-3 text-xs font-semibold uppercase cursor-pointer ${
                    tf === w ? "bg-[var(--ap-ink)] text-white" : "text-[var(--ap-ink-muted)]"
                  }`}
                >
                  {w}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-4 space-y-2.5">
            {sortedSectors.map((sec, idx) => {
              const val = tf === "24h" ? sec.perf24h : tf === "7d" ? sec.perf7d : sec.perf30d;
              const maxAbs = tf === "24h" ? 7 : tf === "7d" ? 18 : 30;
              const widthPct = Math.min(100, Math.max(4, (Math.abs(val) / maxAbs) * 100));
              const isPos = val >= 0;
              return (
                <div
                  key={sec.id}
                  className={`rounded-xl border p-3 ${
                    highlightId === sec.id
                      ? "border-[var(--ap-emerald-border)] bg-[var(--ap-emerald-bg)]/45"
                      : "border-[var(--ap-border)] bg-[var(--ap-bg)]/50"
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2">
                      <span className="font-mono-num text-[var(--ap-ink-subtle)]">#{idx + 1}</span>
                      <span className="font-bold text-[var(--ap-ink)]">{sec.name[lang]}</span>
                      <span className="font-mono-num text-[11px] text-[var(--ap-ink-subtle)]">
                        {sec.leaders}
                      </span>
                    </div>
                    <span
                      className={`font-mono-num font-bold ${
                        isPos ? "text-[var(--ap-emerald)]" : "text-[var(--ap-danger)]"
                      }`}
                    >
                      {isPos ? "+" : ""}
                      {val.toFixed(2)}%
                    </span>
                  </div>
                  <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[var(--ap-border)]">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${widthPct}%`,
                        backgroundColor: isPos ? "#047857" : "#b91c1c",
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--ap-border)] pt-4">
          <span className="inline-flex items-center gap-1.5 text-xs text-[var(--ap-ink-muted)]">
            <TrendingUp className="h-4 w-4 text-[var(--ap-emerald)]" />
            {lang === "zh" ? "轮动期控制滑点，非托管 OTC 零挂单费" : "Execute rotations cleanly with 0% maker OTC"}
          </span>
          <a
            href={ailgnsUrl("otc")}
            target="_blank"
            rel="noopener noreferrer"
            className="ap-btn-primary !min-h-[38px] !px-4 text-xs"
          >
            {lang === "zh" ? "前往 AiLGNS OTC 盘口" : "Open AiLGNS OTC"}
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    </div>
  );
}
