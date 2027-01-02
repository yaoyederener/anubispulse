"use client";

import { useState } from "react";
import { AlertTriangle, ArrowUpRight, CheckCircle2, ShieldAlert, ShieldCheck } from "lucide-react";
import type { LiveSnapshot } from "@/lib/data";
import { ailgnsUrl, type Lang } from "@/lib/i18n";
import { fmtCompactUsd } from "@/lib/market";
import type { EntityPresetConfig } from "@/lib/productEntities";

interface PoolPreset {
  id: string;
  label: Record<Lang, string>;
  liquidity: number;
  vol24h: number;
  buyTax: number;
  sellTax: number;
  top10Pct: number;
  lpLockPct: number;
  verified: boolean;
  renounced: boolean;
  tradeUsd: number;
}

export function DexToolsScorePanel({
  lang,
  snap,
  preset,
}: {
  lang: Lang;
  snap: LiveSnapshot;
  preset?: EntityPresetConfig;
}) {
  const presets: PoolPreset[] = [
    {
      id: "ailgns-dai",
      label: { zh: "Anubis AiLGNS/DAI (实盘)", en: "Anubis AiLGNS/DAI (Live)", ko: "AiLGNS/DAI (실시간)", hi: "AiLGNS/DAI (लाइव)" },
      liquidity: Math.round(snap.anubis.ailgns_dai_tvl_dai),
      vol24h: 6420000,
      buyTax: 0,
      sellTax: 0.3,
      top10Pct: 19,
      lpLockPct: 92,
      verified: true,
      renounced: true,
      tradeUsd: 10000,
    },
    {
      id: "ailgns-lgns",
      label: { zh: "Anubis LGNS 高卖出税池", en: "Anubis LGNS (Sell-Tax Pool)", ko: "Anubis LGNS (매도세 풀)", hi: "Anubis LGNS पूल" },
      liquidity: Math.round(snap.anubis.pools.lgns.tvl_dai),
      vol24h: 8900000,
      buyTax: 0.3,
      sellTax: 48,
      top10Pct: 24,
      lpLockPct: 96,
      verified: true,
      renounced: false,
      tradeUsd: 10000,
    },
    {
      id: "eth-bluechip",
      label: { zh: "蓝筹主池 (WETH/USDC)", en: "Bluechip Pool (WETH/USDC)", ko: "블루칩 풀", hi: "ब्लूचिप पूल" },
      liquidity: 180000000,
      vol24h: 320000000,
      buyTax: 0,
      sellTax: 0,
      top10Pct: 12,
      lpLockPct: 98,
      verified: true,
      renounced: true,
      tradeUsd: 25000,
    },
    {
      id: "meme-trap",
      label: { zh: "高危土狗池演示", en: "High-Risk Meme Trap", ko: "고위험 밈코인 예시", hi: "हाई-रिस्क ट्रैप डेमो" },
      liquidity: 28000,
      vol24h: 19000,
      buyTax: 5,
      sellTax: 22,
      top10Pct: 68,
      lpLockPct: 15,
      verified: false,
      renounced: false,
      tradeUsd: 3000,
    },
  ];

  const init = preset?.scorePreset ?? presets[0];
  const initLiq =
    preset?.scorePresetKey === "ailgns-dai-pool"
      ? Math.round(snap.anubis.ailgns_dai_tvl_dai)
      : preset?.scorePresetKey === "lgns-dai-pool"
      ? Math.round(snap.anubis.pools.lgns.tvl_dai)
      : preset?.scorePresetKey === "glgns-dai-pool"
      ? Math.round(snap.anubis.pools.glgns.tvl_dai)
      : init.liquidity;

  const [liquidity, setLiquidity] = useState(initLiq);
  const [vol24h, setVol24h] = useState(init.vol24h);
  const [buyTax, setBuyTax] = useState(init.buyTax);
  const [sellTax, setSellTax] = useState(init.sellTax);
  const [top10Pct, setTop10Pct] = useState(init.top10Pct);
  const [lpLockPct, setLpLockPct] = useState(init.lpLockPct);
  const [verified, setVerified] = useState(init.verified);
  const [renounced, setRenounced] = useState(init.renounced);
  const [tradeUsd, setTradeUsd] = useState(init.tradeUsd);

  function loadPreset(p: PoolPreset) {
    setLiquidity(p.liquidity);
    setVol24h(p.vol24h);
    setBuyTax(p.buyTax);
    setSellTax(p.sellTax);
    setTop10Pct(p.top10Pct);
    setLpLockPct(p.lpLockPct);
    setVerified(p.verified);
    setRenounced(p.renounced);
    setTradeUsd(p.tradeUsd);
  }

  // 4-Pillar Score Computation (0-99)
  const liqScore =
    liquidity >= 5000000
      ? 22
      : liquidity >= 1000000
      ? 19
      : liquidity >= 250000
      ? 14
      : liquidity >= 50000
      ? 9
      : 3;
  const volRatio = liquidity > 0 ? vol24h / liquidity : 0;
  const volScore = volRatio >= 0.05 && volRatio <= 8 ? 8 : vol24h > 20000 ? 5 : 2;
  const pillarLiq = Math.min(30, liqScore + volScore);

  const totalTax = Math.max(0, buyTax) + Math.max(0, sellTax);
  const pillarTax =
    totalTax <= 1 ? 30 : totalTax <= 3 ? 25 : totalTax <= 8 ? 17 : totalTax <= 15 ? 9 : 2;

  const holderPart = top10Pct <= 20 ? 15 : top10Pct <= 35 ? 11 : top10Pct <= 50 ? 6 : 2;
  const lockPart = Math.round((Math.min(100, Math.max(0, lpLockPct)) / 100) * 10);
  const pillarHold = Math.min(25, holderPart + lockPart);

  const pillarSec = (verified ? 9 : 0) + (renounced ? 6 : 2);
  const totalScore = Math.min(99, Math.max(0, pillarLiq + pillarTax + pillarHold + pillarSec));

  // Constant-product AMM slippage estimate
  const halfLiq = Math.max(1, liquidity / 2);
  const priceImpactPct = (Math.max(0, tradeUsd) / (halfLiq + Math.max(0, tradeUsd))) * 100;
  const totalSellLossPct = Math.min(99, priceImpactPct + Math.max(0, sellTax) + 0.3);
  const dexNetOut = Math.max(0, tradeUsd) * (1 - totalSellLossPct / 100);
  const otcMakerOut = Math.max(0, tradeUsd);
  const otcSavings = Math.max(0, otcMakerOut - dexNetOut);

  const ringColor =
    totalScore >= 75 ? "#047857" : totalScore >= 48 ? "#b45309" : "#b91c1c";
  const dashOffset = 283 - (283 * totalScore) / 100;

  const flags: string[] = [];
  if (liquidity < 50000) flags.push(lang === "zh" ? "池子深度低于 $50K，大额卖出极易砸穿盘口" : "Pool liquidity < $50K — severe exit slippage risk");
  if (sellTax >= 10) flags.push(lang === "zh" ? `卖出税高达 ${sellTax}%，直接走 DEX 卖出将损失惨重` : `High ${sellTax}% sell tax — direct DEX exit is heavily penalized`);
  if (top10Pct >= 50) flags.push(lang === "zh" ? `前十地址控盘 ${top10Pct}%，存在集中砸盘隐患` : `Top-10 concentration at ${top10Pct}% — whale dump risk`);
  if (lpLockPct < 50) flags.push(lang === "zh" ? `LP 锁仓仅 ${lpLockPct}%，存在撤池子风险` : `LP lock ratio only ${lpLockPct}% — rug-pull exposure`);
  if (!verified) flags.push(lang === "zh" ? "合约源码未开源验证" : "Smart contract source not verified");
  if (priceImpactPct >= 3) flags.push(lang === "zh" ? `当前交易额价格冲击达 ${priceImpactPct.toFixed(2)}%` : `Trade size creates ${priceImpactPct.toFixed(2)}% AMM price impact`);

  return (
    <div className="space-y-5">
      {/* Quick Presets */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-semibold text-[var(--ap-ink-muted)]">
          {lang === "zh" ? "一键载入典型池子:" : "Load preset pool:"}
        </span>
        {presets.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => loadPreset(p)}
            className="min-h-[34px] rounded-lg border border-[var(--ap-border-strong)] bg-white px-3 text-xs font-semibold text-[var(--ap-ink)] hover:border-[var(--ap-ink)] cursor-pointer"
          >
            {p.label[lang]}
          </button>
        ))}
      </div>

      <div className="grid gap-5 lg:grid-cols-12">
        {/* Left: Interactive Inputs */}
        <div className="ap-card space-y-4 p-5 lg:col-span-7">
          <h2 className="font-display text-lg font-semibold text-[var(--ap-ink)]">
            {lang === "zh" ? "池子参数与深度输入" : "Pool Metrics & Slippage Inputs"}
          </h2>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-xs">
              <span className="font-semibold text-[var(--ap-ink-muted)]">
                {lang === "zh" ? "池子总流动性 Liquidity (USD)" : "Pool Liquidity (USD)"}
              </span>
              <input
                type="number"
                min="0"
                step="10000"
                value={liquidity}
                onChange={(e) => setLiquidity(Math.max(0, Number(e.target.value) || 0))}
                className="font-mono-num mt-1 min-h-[40px] w-full rounded-lg border border-[var(--ap-border-strong)] bg-[var(--ap-bg)] px-3 text-sm font-semibold"
              />
            </label>
            <label className="block text-xs">
              <span className="font-semibold text-[var(--ap-ink-muted)]">
                {lang === "zh" ? "24H 成交额 Volume (USD)" : "24H Volume (USD)"}
              </span>
              <input
                type="number"
                min="0"
                step="10000"
                value={vol24h}
                onChange={(e) => setVol24h(Math.max(0, Number(e.target.value) || 0))}
                className="font-mono-num mt-1 min-h-[40px] w-full rounded-lg border border-[var(--ap-border-strong)] bg-[var(--ap-bg)] px-3 text-sm font-semibold"
              />
            </label>
            <label className="block text-xs">
              <span className="flex justify-between font-semibold text-[var(--ap-ink-muted)]">
                <span>{lang === "zh" ? "买入税 Buy Tax" : "Buy Tax"}</span>
                <span className="font-mono-num text-[var(--ap-ink)]">{buyTax}%</span>
              </span>
              <input
                type="range"
                min="0"
                max="30"
                step="0.5"
                value={buyTax}
                onChange={(e) => setBuyTax(Number(e.target.value))}
                className="mt-2 w-full accent-[var(--ap-ink)]"
              />
            </label>
            <label className="block text-xs">
              <span className="flex justify-between font-semibold text-[var(--ap-ink-muted)]">
                <span>{lang === "zh" ? "卖出税 Sell Tax" : "Sell Tax"}</span>
                <span className="font-mono-num text-[var(--ap-danger)]">{sellTax}%</span>
              </span>
              <input
                type="range"
                min="0"
                max="55"
                step="0.5"
                value={sellTax}
                onChange={(e) => setSellTax(Number(e.target.value))}
                className="mt-2 w-full accent-[var(--ap-danger)]"
              />
            </label>
            <label className="block text-xs">
              <span className="flex justify-between font-semibold text-[var(--ap-ink-muted)]">
                <span>{lang === "zh" ? "前十持仓集中度 Top-10" : "Top-10 Holder Concentration"}</span>
                <span className="font-mono-num text-[var(--ap-ink)]">{top10Pct}%</span>
              </span>
              <input
                type="range"
                min="5"
                max="95"
                step="1"
                value={top10Pct}
                onChange={(e) => setTop10Pct(Number(e.target.value))}
                className="mt-2 w-full accent-[var(--ap-ink)]"
              />
            </label>
            <label className="block text-xs">
              <span className="flex justify-between font-semibold text-[var(--ap-ink-muted)]">
                <span>{lang === "zh" ? "LP 锁定比例" : "LP Lock Ratio"}</span>
                <span className="font-mono-num text-[var(--ap-emerald)]">{lpLockPct}%</span>
              </span>
              <input
                type="range"
                min="0"
                max="100"
                step="1"
                value={lpLockPct}
                onChange={(e) => setLpLockPct(Number(e.target.value))}
                className="mt-2 w-full accent-[var(--ap-emerald)]"
              />
            </label>
          </div>

          <div className="grid gap-3 border-t border-[var(--ap-border)] pt-4 sm:grid-cols-3">
            <label className="flex items-center gap-2 rounded-lg border border-[var(--ap-border)] bg-[var(--ap-bg)] px-3 py-2.5 text-xs font-semibold cursor-pointer">
              <input type="checkbox" checked={verified} onChange={(e) => setVerified(e.target.checked)} />
              {lang === "zh" ? "合约已开源验证" : "Contract Verified"}
            </label>
            <label className="flex items-center gap-2 rounded-lg border border-[var(--ap-border)] bg-[var(--ap-bg)] px-3 py-2.5 text-xs font-semibold cursor-pointer">
              <input type="checkbox" checked={renounced} onChange={(e) => setRenounced(e.target.checked)} />
              {lang === "zh" ? "已弃权/无增发" : "Mint Renounced"}
            </label>
            <label className="block text-xs">
              <span className="font-semibold text-[var(--ap-ink-muted)]">
                {lang === "zh" ? "拟卖出金额 (USD)" : "Test Trade Size ($)"}
              </span>
              <input
                type="number"
                min="100"
                step="500"
                value={tradeUsd}
                onChange={(e) => setTradeUsd(Math.max(0, Number(e.target.value) || 0))}
                className="font-mono-num mt-1 min-h-[36px] w-full rounded-lg border border-[var(--ap-border-strong)] bg-white px-2.5 text-xs font-semibold"
              />
            </label>
          </div>
        </div>

        {/* Right: Radial Score & Slippage Result */}
        <div className="ap-card flex flex-col justify-between p-5 lg:col-span-5">
          <div>
            <div className="flex items-center gap-5">
              <svg width="106" height="106" viewBox="0 0 110 110" className="shrink-0">
                <circle cx="55" cy="55" r="45" fill="none" stroke="#e4e2da" strokeWidth="10" />
                <circle
                  cx="55"
                  cy="55"
                  r="45"
                  fill="none"
                  stroke={ringColor}
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeDasharray="283"
                  strokeDashoffset={dashOffset}
                  transform="rotate(-90 55 55)"
                />
                <text x="55" y="54" textAnchor="middle" className="font-mono-num fill-[#0f172a] text-2xl font-bold">
                  {totalScore}
                </text>
                <text x="55" y="70" textAnchor="middle" className="fill-[#64748b] text-[10px] font-semibold">
                  / 99 SCORE
                </text>
              </svg>

              <div className="flex-1 space-y-1.5 text-xs">
                <div className="flex justify-between">
                  <span className="text-[var(--ap-ink-muted)]">{lang === "zh" ? "流动性深度" : "Liquidity"}</span>
                  <span className="font-mono-num font-bold">{pillarLiq}/30</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[var(--ap-ink-muted)]">{lang === "zh" ? "税费公平度" : "Tax Fairness"}</span>
                  <span className="font-mono-num font-bold">{pillarTax}/30</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[var(--ap-ink-muted)]">{lang === "zh" ? "分散与锁仓" : "Holders/Lock"}</span>
                  <span className="font-mono-num font-bold">{pillarHold}/25</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[var(--ap-ink-muted)]">{lang === "zh" ? "合约安全" : "Contract"}</span>
                  <span className="font-mono-num font-bold">{pillarSec}/15</span>
                </div>
              </div>
            </div>

            {/* Slippage & OTC Comparison */}
            <div className="mt-4 rounded-xl border border-[var(--ap-border)] bg-[var(--ap-bg)] p-3.5 text-xs space-y-2">
              <div className="flex justify-between">
                <span className="text-[var(--ap-ink-muted)]">{lang === "zh" ? "池子深度" : "Pool Depth"}</span>
                <span className="font-mono-num font-semibold">{fmtCompactUsd(liquidity)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--ap-ink-muted)]">{lang === "zh" ? "预估 AMM 价格冲击" : "Est. AMM Price Impact"}</span>
                <span className="font-mono-num font-semibold">{priceImpactPct.toFixed(2)}%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--ap-ink-muted)]">{lang === "zh" ? "DEX 卖出综合损耗（含税+0.3%）" : "Total DEX Exit Loss"}</span>
                <span className="font-mono-num font-bold text-[var(--ap-danger)]">-{totalSellLossPct.toFixed(2)}%</span>
              </div>
              <div className="flex justify-between border-t border-[var(--ap-border)] pt-2">
                <span className="font-semibold text-[var(--ap-emerald)]">
                  {lang === "zh" ? "改用 0% 挂单 OTC 预计多省" : "Est. Savings via 0% Maker OTC"}
                </span>
                <span className="font-mono-num font-bold text-[var(--ap-emerald)]">
                  +${otcSavings.toLocaleString("en-US", { maximumFractionDigits: 2 })}
                </span>
              </div>
            </div>

            {/* Risk Flags */}
            <div className="mt-3 space-y-1.5">
              {flags.length === 0 ? (
                <div className="flex items-center gap-1.5 rounded-lg bg-[var(--ap-emerald-bg)] px-3 py-2 text-xs font-semibold text-[var(--ap-emerald)]">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  {lang === "zh" ? "未触发高危风险警报，池子健康度良好。" : "No high-risk flags triggered."}
                </div>
              ) : (
                flags.map((f) => (
                  <div
                    key={f}
                    className="flex items-start gap-1.5 rounded-lg bg-[var(--ap-danger-bg)] px-3 py-2 text-xs text-[var(--ap-danger)]"
                  >
                    {totalScore < 48 ? (
                      <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                    ) : (
                      <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                    )}
                    <span>{f}</span>
                  </div>
                ))
              )}
            </div>
          </div>

          <a
            href={ailgnsUrl("otc")}
            target="_blank"
            rel="noopener noreferrer"
            className="ap-btn-primary mt-4 w-full text-xs"
          >
            <ShieldCheck className="h-4 w-4" />
            {lang === "zh" ? "前往 AiLGNS 非托管 OTC 避税成交" : "Trade via AiLGNS 0% Maker OTC"}
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    </div>
  );
}
