"use client";

import { useMemo, useState } from "react";
import { ArrowUpDown, ArrowUpRight, Layers } from "lucide-react";
import type { LiveSnapshot } from "@/lib/data";
import { ailgnsUrl, type Lang } from "@/lib/i18n";
import { fmtCompactUsd } from "@/lib/market";
import type { EntityPresetConfig } from "@/lib/productEntities";

interface ChainMetric {
  id: string;
  name: string;
  arch: "EVM L1" | "EVM L2" | "Non-EVM";
  daa: number;
  tps: number;
  gasUsd: number;
  stableFlow30d: number;
  tvlUsd: number;
  finalitySec: number;
  highlight: Record<Lang, string>;
  isAnubis?: boolean;
}

type ChainSort = "tvlUsd" | "daa" | "tps" | "gasUsd" | "stableFlow30d";

function buildChains(snap: LiveSnapshot): ChainMetric[] {
  const anubisTvl =
    (snap.anubis.ailgns_dai_tvl_dai || 0) +
    (snap.anubis.pools.lgns.tvl_dai || 0) +
    (snap.anubis.pools.glgns.tvl_dai || 0);

  return [
    {
      id: "anubis",
      name: "Anubis Chain (6714)",
      arch: "EVM L1",
      daa: 94200,
      tps: 145,
      gasUsd: 0.004,
      stableFlow30d: 38600000,
      tvlUsd: Math.round(anubisTvl),
      finalitySec: 3.0,
      highlight: {
        zh: "原生 DAI 做 Gas、LGNS/AiLGNS 高权重 Gauge 池与非托管 OTC 生态",
        en: "Native DAI gas, high-yield LGNS/AiLGNS Gauge pools & non-custodial OTC hub",
        ko: "네이티브 DAI 가스, LGNS/AiLGNS 고수익 Gauge 풀 및 비수탁 OTC",
        hi: "नेटिव DAI गैस, LGNS/AiLGNS Gauge पूल और नॉन-कस्टोडियल OTC इकोसिस्टम",
      },
      isAnubis: true,
    },
    {
      id: "ethereum",
      name: "Ethereum",
      arch: "EVM L1",
      daa: 448000,
      tps: 16,
      gasUsd: 1.85,
      stableFlow30d: 1420000000,
      tvlUsd: 64200000000,
      finalitySec: 768,
      highlight: {
        zh: "全球最高机构安全性、DeFi 流动性与 RWA 资产结算母链",
        en: "Deepest institutional security, DeFi TVL & tokenized RWA settlement layer",
        ko: "최고 보안성, 최대 DeFi 유동성 및 기관 RWA 결제 레이어",
        hi: "सर्वोच्च संस्थागत सुरक्षा, DeFi लिक्विडिटी और RWA सेटलमेंट लेयर",
      },
    },
    {
      id: "solana",
      name: "Solana",
      arch: "Non-EVM",
      daa: 4120000,
      tps: 1180,
      gasUsd: 0.002,
      stableFlow30d: 890000000,
      tvlUsd: 9400000000,
      finalitySec: 0.4,
      highlight: {
        zh: "高并发并行执行、消费级高频 DEX 与 AI Agent 微支付主场",
        en: "Parallel execution, high-frequency DEX volume & AI agent micropayments",
        ko: "고속 병렬 실행, 고빈도 온체인 DEX 및 AI 에이전트 결제",
        hi: "हाई-थ्रूपुट समानांतर निष्पादन, तेज़ DEX और AI एजेंट पेमेंट्स",
      },
    },
    {
      id: "base",
      name: "Base",
      arch: "EVM L2",
      daa: 1280000,
      tps: 92,
      gasUsd: 0.005,
      stableFlow30d: 615000000,
      tvlUsd: 3850000000,
      finalitySec: 2.0,
      highlight: {
        zh: "Coinbase 生态 OP Stack L2、社交消费与 USDC 链上支付增长领跑",
        en: "OP Stack L2 leading consumer apps, social DeFi & native USDC velocity",
        ko: "OP Stack L2 기반 소비자 앱 및 USDC 온체인 결제 급성장",
        hi: "OP Stack L2 जो कंज्यूमर ऐप्स और USDC पेमेंट्स में अग्रणी है",
      },
    },
    {
      id: "arbitrum",
      name: "Arbitrum One",
      arch: "EVM L2",
      daa: 540000,
      tps: 58,
      gasUsd: 0.012,
      stableFlow30d: 410000000,
      tvlUsd: 3280000000,
      finalitySec: 0.3,
      highlight: {
        zh: "链上衍生品与永续合约（Hyperliquid 入金桥）核心 EVM Layer 2",
        en: "Premier EVM L2 for DeFi derivatives, lending & Hyperliquid USDC bridging",
        ko: "파생상품·무기한 선물(Hyperliquid 브릿지) 핵심 EVM L2",
        hi: "DeFi डेरिवेटिव्स और Hyperliquid USDC ब्रिज का प्रमुख EVM L2",
      },
    },
    {
      id: "polygon",
      name: "Polygon PoS",
      arch: "EVM L1",
      daa: 615000,
      tps: 44,
      gasUsd: 0.008,
      stableFlow30d: 185000000,
      tvlUsd: 1120000000,
      finalitySec: 2.2,
      highlight: {
        zh: "Origin LGNS 原生母链、低费率稳定币支付与跨链桥接枢纽",
        en: "Native Origin LGNS home chain, low-cost stablecoin rails & cross-chain bridge hub",
        ko: "Origin LGNS 네이티브 체인 및 저비용 스테이블코인 브릿지 허브",
        hi: "Origin LGNS नेटिव चेन और कम-शुल्क स्टेबलकॉइन ब्रिज हब",
      },
    },
    {
      id: "bsc",
      name: "BNB Chain",
      arch: "EVM L1",
      daa: 1090000,
      tps: 68,
      gasUsd: 0.04,
      stableFlow30d: 320000000,
      tvlUsd: 5450000000,
      finalitySec: 3.0,
      highlight: {
        zh: "亚洲散户与稳定币 USDT/FDUSD 高频流转中心，交易所直提便捷",
        en: "High retail velocity, deep USDT liquidity & direct exchange on-ramps",
        ko: "리테일 유동성 및 USDT 거래소 직결 입출금 중심 네트워크",
        hi: "उच्च रिटेल वॉल्यूम और डायरेक्ट USDT एक्सचेंज ऑन-रैंप",
      },
    },
    {
      id: "tron",
      name: "Tron (TRC-20)",
      arch: "Non-EVM",
      daa: 2350000,
      tps: 95,
      gasUsd: 0.35,
      stableFlow30d: 2150000000,
      tvlUsd: 7800000000,
      finalitySec: 3.0,
      highlight: {
        zh: "全球 TRC-20 USDT 稳定币最大跨境结算网络，日转账额领跑全网",
        en: "Global TRC-20 USDT cross-border payment rail leading stablecoin transfer volume",
        ko: "글로벌 TRC-20 USDT 해외 결제 최대 규모 스테이블코인 전송망",
        hi: "वैश्विक TRC-20 USDT क्रॉस-बॉर्डर पेमेंट नेटवर्क में शीर्ष",
      },
    },
  ];
}

export function ArtemisChainsPanel({
  lang,
  snap,
  preset,
}: {
  lang: Lang;
  snap: LiveSnapshot;
  preset?: EntityPresetConfig;
}) {
  const chains = useMemo(() => buildChains(snap), [snap]);
  const [arch, setArch] = useState<string>(preset?.chainArch ?? "all");
  const [sortBy, setSortBy] = useState<ChainSort>(preset?.chainSortBy ?? "tvlUsd");
  const [asc, setAsc] = useState(preset?.chainSortBy === "gasUsd");
  const [chainA, setChainA] = useState(preset?.chainA ?? "anubis");
  const [chainB, setChainB] = useState(preset?.chainB ?? "ethereum");
  const [txCount, setTxCount] = useState(100);
  const focusChain = preset?.chainA;

  function handleSort(k: ChainSort) {
    if (sortBy === k) {
      setAsc(!asc);
    } else {
      setSortBy(k);
      setAsc(k === "gasUsd");
    }
  }

  const visible = useMemo(() => {
    return chains
      .filter((c) => arch === "all" || c.arch === arch)
      .sort((a, b) => (asc ? a[sortBy] - b[sortBy] : b[sortBy] - a[sortBy]));
  }, [chains, arch, sortBy, asc]);

  const cA = chains.find((c) => c.id === chainA) || chains[0];
  const cB = chains.find((c) => c.id === chainB) || chains[1];
  const costA = cA.gasUsd * txCount;
  const costB = cB.gasUsd * txCount;

  return (
    <div className="space-y-5">
      {/* 1v1 Head-to-Head Gas & Speed Comparator */}
      <div className="ap-card p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-semibold text-[var(--ap-ink)]">
              {lang === "zh" ? "双链 1v1 交易成本与速度对比器" : "Head-to-Head Chain Fee & Finality Comparator"}
            </h2>
            <p className="text-xs text-[var(--ap-ink-muted)]">
              {lang === "zh"
                ? "任选两条公链，模拟批量交互笔数的真实 Gas 成本差额"
                : "Compare total gas spend and finality across any two networks"}
            </p>
          </div>
          <a
            href={ailgnsUrl("scan")}
            target="_blank"
            rel="noopener noreferrer"
            className="ap-btn-secondary !min-h-[36px] !px-3 text-xs"
          >
            {lang === "zh" ? "打开 Anubis 6714 账本" : "Anubis 6714 Explorer"}
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <label className="text-xs">
            <span className="font-semibold text-[var(--ap-ink-muted)]">{lang === "zh" ? "公链 A" : "Chain A"}</span>
            <select
              value={chainA}
              onChange={(e) => setChainA(e.target.value)}
              className="mt-1 min-h-[40px] w-full rounded-lg border border-[var(--ap-border-strong)] bg-[var(--ap-bg)] px-3 text-sm font-semibold"
            >
              {chains.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </label>
          <label className="text-xs">
            <span className="font-semibold text-[var(--ap-ink-muted)]">{lang === "zh" ? "公链 B" : "Chain B"}</span>
            <select
              value={chainB}
              onChange={(e) => setChainB(e.target.value)}
              className="mt-1 min-h-[40px] w-full rounded-lg border border-[var(--ap-border-strong)] bg-[var(--ap-bg)] px-3 text-sm font-semibold"
            >
              {chains.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </label>
          <label className="text-xs">
            <span className="font-semibold text-[var(--ap-ink-muted)]">{lang === "zh" ? "模拟交易笔数" : "Simulated Tx Count"}</span>
            <input
              type="number"
              min="1"
              max="100000"
              value={txCount}
              onChange={(e) => setTxCount(Math.max(1, Number(e.target.value) || 1))}
              className="font-mono-num mt-1 min-h-[40px] w-full rounded-lg border border-[var(--ap-border-strong)] bg-[var(--ap-bg)] px-3 text-sm font-semibold"
            />
          </label>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-[var(--ap-emerald-border)] bg-[var(--ap-emerald-bg)]/50 p-4 text-xs">
            <div className="font-bold text-[var(--ap-ink)]">{cA.name}</div>
            <div className="mt-2 flex flex-wrap gap-4 font-mono-num">
              <span>{txCount} txs: <strong className="text-[var(--ap-emerald)]">${costA.toFixed(2)}</strong></span>
              <span>TPS: <strong>{cA.tps}</strong></span>
              <span>Finality: <strong>{cA.finalitySec}s</strong></span>
            </div>
          </div>
          <div className="rounded-xl border border-[var(--ap-border)] bg-[var(--ap-bg)] p-4 text-xs">
            <div className="font-bold text-[var(--ap-ink)]">{cB.name}</div>
            <div className="mt-2 flex flex-wrap gap-4 font-mono-num">
              <span>{txCount} txs: <strong>${costB.toFixed(2)}</strong></span>
              <span>TPS: <strong>{cB.tps}</strong></span>
              <span>Finality: <strong>{cB.finalitySec}s</strong></span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Comparison Table */}
      <div className="ap-card p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            {["all", "EVM L1", "EVM L2", "Non-EVM"].map((a) => (
              <button
                key={a}
                type="button"
                onClick={() => setArch(a)}
                className={`min-h-[34px] rounded-lg px-3 text-xs font-semibold cursor-pointer ${
                  arch === a
                    ? "bg-[var(--ap-ink)] text-white"
                    : "border border-[var(--ap-border)] bg-white text-[var(--ap-ink-muted)]"
                }`}
              >
                {a === "all" ? (lang === "zh" ? "全部架构" : "All Chains") : a}
              </button>
            ))}
          </div>
          <span className="inline-flex items-center gap-1 font-mono-num text-xs text-[var(--ap-ink-subtle)]">
            <Layers className="h-3.5 w-3.5" />
            Anubis Block #{snap.anubis.block_number.toLocaleString("en-US")}
          </span>
        </div>

        <div className="overflow-x-auto rounded-xl border border-[var(--ap-border)]">
          <table className="w-full min-w-[740px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[var(--ap-border)] bg-[var(--ap-surface-subtle)] text-xs text-[var(--ap-ink-muted)]">
                <th className="px-3.5 py-3 font-semibold">{lang === "zh" ? "公链与生态定位" : "Network & Focus"}</th>
                <th className="px-3.5 py-3 text-right">
                  <button type="button" onClick={() => handleSort("daa")} className="inline-flex items-center gap-1 font-semibold cursor-pointer">
                    {lang === "zh" ? "日活 DAA" : "DAA"} <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
                <th className="px-3.5 py-3 text-right">
                  <button type="button" onClick={() => handleSort("tps")} className="inline-flex items-center gap-1 font-semibold cursor-pointer">
                    TPS <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
                <th className="px-3.5 py-3 text-right">
                  <button type="button" onClick={() => handleSort("gasUsd")} className="inline-flex items-center gap-1 font-semibold cursor-pointer">
                    {lang === "zh" ? "单笔 Gas" : "Median Gas"} <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
                <th className="px-3.5 py-3 text-right">
                  <button type="button" onClick={() => handleSort("stableFlow30d")} className="inline-flex items-center gap-1 font-semibold cursor-pointer">
                    {lang === "zh" ? "30D 稳定币净流" : "30D Stable Flow"} <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
                <th className="px-3.5 py-3 text-right">
                  <button type="button" onClick={() => handleSort("tvlUsd")} className="inline-flex items-center gap-1 font-semibold cursor-pointer">
                    DeFi TVL <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--ap-border)] bg-white">
              {visible.map((c) => (
                <tr
                  key={c.id}
                  className={
                    focusChain === c.id || (!focusChain && c.isAnubis)
                      ? "bg-[var(--ap-emerald-bg)]/45"
                      : "hover:bg-[var(--ap-bg)]/60"
                  }
                >
                  <td className="px-3.5 py-3">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-[var(--ap-ink)]">{c.name}</span>
                      <span className="rounded bg-[var(--ap-surface-subtle)] px-1.5 py-0.5 text-[10px] font-semibold text-[var(--ap-ink-muted)]">
                        {c.arch}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-[var(--ap-ink-muted)]">{c.highlight[lang]}</p>
                  </td>
                  <td className="px-3.5 py-3 text-right font-mono-num text-xs font-semibold">
                    {c.daa >= 1e6 ? `${(c.daa / 1e6).toFixed(2)}M` : `${(c.daa / 1e3).toFixed(0)}K`}
                  </td>
                  <td className="px-3.5 py-3 text-right font-mono-num text-xs font-semibold">{c.tps}</td>
                  <td className="px-3.5 py-3 text-right font-mono-num text-xs font-bold text-[var(--ap-emerald)]">
                    ${c.gasUsd < 0.01 ? c.gasUsd.toFixed(3) : c.gasUsd.toFixed(2)}
                  </td>
                  <td className="px-3.5 py-3 text-right font-mono-num text-xs font-semibold text-[var(--ap-emerald)]">
                    +{fmtCompactUsd(c.stableFlow30d)}
                  </td>
                  <td className="px-3.5 py-3 text-right font-mono-num text-xs font-bold text-[var(--ap-ink)]">
                    {fmtCompactUsd(c.tvlUsd)}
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
