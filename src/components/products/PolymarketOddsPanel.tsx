"use client";

import { useEffect, useState } from "react";
import { ArrowUpRight, Database, Scale, Wifi } from "lucide-react";
import { ailgnsUrl, type Lang } from "@/lib/i18n";
import { fmtCompactUsd } from "@/lib/market";
import type { EntityPresetConfig } from "@/lib/productEntities";

interface PredictionMarket {
  id: string;
  category: "Crypto" | "Macro" | "DeFi & AI";
  question: Record<Lang, string>;
  yesPrice: number; // 0.01 - 0.99
  volumeUsd: number;
  endDate: string;
}

const CURATED_MARKETS: PredictionMarket[] = [
  {
    id: "btc-120k",
    category: "Crypto",
    question: {
      zh: "BTC 年内是否突破 $120,000 历史新高？",
      en: "Will Bitcoin (BTC) break $120,000 this year?",
      ko: "비트코인(BTC)이 올해 $120,000을 돌파할까요?",
      hi: "क्या बिटकॉइन (BTC) इस वर्ष $120,000 पार करेगा?",
    },
    yesPrice: 0.44,
    volumeUsd: 42800000,
    endDate: "2027-12-31",
  },
  {
    id: "eth-staking-etf",
    category: "Crypto",
    question: {
      zh: "美国现货以太坊 ETF 是否全面获批原生质押收益？",
      en: "Will US Spot Ethereum ETFs gain native staking approval?",
      ko: "미국 현물 이더리움 ETF 스테이킹 수익이 승인될까요?",
      hi: "क्या US स्पॉट एथेरियम ETF को नेटिव स्टेकिंग मंजूरी मिलेगी?",
    },
    yesPrice: 0.67,
    volumeUsd: 18400000,
    endDate: "2027-06-30",
  },
  {
    id: "anubis-tvl-300m",
    category: "DeFi & AI",
    question: {
      zh: "Anubis Chain (6714) 核心池总 TVL 本季度是否站上 $300M？",
      en: "Will Anubis Chain (6714) core pool TVL surpass $300M this quarter?",
      ko: "Anubis 체인(6714) 핵심 풀 TVL이 이번 분기 $300M을 돌파할까요?",
      hi: "क्या Anubis Chain (6714) का कोर पूल TVL इस तिमाही $300M पार करेगा?",
    },
    yesPrice: 0.58,
    volumeUsd: 4600000,
    endDate: "2027-03-31",
  },
  {
    id: "fed-cuts",
    category: "Macro",
    question: {
      zh: "美联储下两次议息会议内是否宣布至少降息 25 bps？",
      en: "Will the Fed cut rates by at least 25 bps within the next two meetings?",
      ko: "연준이 향후 두 차례 FOMC 내 25bp 이상 금리를 인하할까요?",
      hi: "क्या फेडरल रिज़र्व अगली दो बैठकों में कम से कम 25 bps दर कटौती करेगा?",
    },
    yesPrice: 0.61,
    volumeUsd: 61500000,
    endDate: "2027-05-15",
  },
  {
    id: "sol-etf",
    category: "Crypto",
    question: {
      zh: "Solana (SOL) 现货 ETF 年内资金净流入是否超过 $5B？",
      en: "Will Spot Solana (SOL) ETFs record >$5B net inflows this year?",
      ko: "솔라나(SOL) 현물 ETF 순유입이 연내 $5B를 돌파할까요?",
      hi: "क्या स्पॉट सोलाना ETF में इस साल $5B+ नेट इनफ्लो होगा?",
    },
    yesPrice: 0.39,
    volumeUsd: 14900000,
    endDate: "2027-12-31",
  },
  {
    id: "ai-agent-dex",
    category: "DeFi & AI",
    question: {
      zh: "AI Agent 链上自主交易量占比年内是否突破全网 DEX 的 15%？",
      en: "Will autonomous AI Agent volume exceed 15% of total DEX flow this year?",
      ko: "AI 에이전트 온체인 거래 비중이 전체 DEX의 15%를 넘을까요?",
      hi: "क्या AI एजेंट का ऑन-चेन वॉल्यूम कुल DEX वॉल्यूम का 15% पार करेगा?",
    },
    yesPrice: 0.52,
    volumeUsd: 9800000,
    endDate: "2027-09-30",
  },
  {
    id: "us-crypto-reg",
    category: "Macro",
    question: {
      zh: "美国国会年内是否正式签署全面稳定币与加密市场结构法案？",
      en: "Will the US Congress enact a federal stablecoin & crypto market-structure bill this year?",
      ko: "미국 의회가 연내 연방 스테이블코인·암호화폐 시장구조 법안을 통과시킬까요?",
      hi: "क्या अमेरिकी कांग्रेस इस वर्ष फेडरल स्टेबलकॉइन और क्रिप्टो कानून पारित करेगी?",
    },
    yesPrice: 0.56,
    volumeUsd: 12600000,
    endDate: "2027-11-30",
  },
  {
    id: "stablecoin-300b",
    category: "DeFi & AI",
    question: {
      zh: "全球链上稳定币总市值年内是否突破 $300B 历史里程碑？",
      en: "Will total global stablecoin market cap surpass $300B this year?",
      ko: "글로벌 스테이블코인 총 시가총액이 연내 $300B를 돌파할까요?",
      hi: "क्या वैश्विक स्टेबलकॉइन मार्केट कैप इस वर्ष $300B पार करेगा?",
    },
    yesPrice: 0.53,
    volumeUsd: 8400000,
    endDate: "2027-12-31",
  },
];

export function PolymarketOddsPanel({
  lang,
  preset,
}: {
  lang: Lang;
  preset?: EntityPresetConfig;
}) {
  const [markets, setMarkets] = useState<PredictionMarket[]>(CURATED_MARKETS);
  const [live, setLive] = useState(false);
  const [cat, setCat] = useState<string>(preset?.pmCategory ?? "all");

  const initMarket =
    CURATED_MARKETS.find((m) => m.id === preset?.pmMarketId) ?? CURATED_MARKETS[0];

  // Kelly & Implied Probability Calculator
  const [selectedTitle, setSelectedTitle] = useState(initMarket.question[lang]);
  const [yesCents, setYesCents] = useState(preset?.pmYesCents ?? Math.round(initMarket.yesPrice * 100));
  const [myProbPct, setMyProbPct] = useState(preset?.pmMyProbPct ?? 55);
  const [bankroll, setBankroll] = useState(2000);
  const [kellyFrac, setKellyFrac] = useState<0.25 | 0.5 | 1>(preset?.pmKellyFrac ?? 0.5);

  useEffect(() => {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 4200);
    fetch("https://gamma-api.polymarket.com/markets?closed=false&limit=6&order=volume24hr&ascending=false", {
      signal: ctrl.signal,
    })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error("http"))))
      .then((data) => {
        if (!Array.isArray(data) || data.length === 0) return;
        const parsed: PredictionMarket[] = [];
        for (const m of data) {
          const q = typeof m?.question === "string" ? m.question : "";
          let price = 0.5;
          try {
            const arr = typeof m?.outcomePrices === "string" ? JSON.parse(m.outcomePrices) : m?.outcomePrices;
            if (Array.isArray(arr) && arr.length > 0) {
              const p0 = Number(arr[0]);
              if (p0 > 0.01 && p0 < 0.99) price = p0;
            }
          } catch {
            // keep 0.5
          }
          if (q) {
            parsed.push({
              id: `pm-${String(m.id || parsed.length)}`,
              category: "Crypto",
              question: { zh: q, en: q, ko: q, hi: q },
              yesPrice: Number(price.toFixed(2)),
              volumeUsd: Number(m.volumeNum || m.volume) || 1000000,
              endDate: String(m.endDateIso || "2027-12-31").slice(0, 10),
            });
          }
        }
        if (parsed.length > 0) {
          setMarkets([...CURATED_MARKETS, ...parsed.slice(0, 4)]);
          setLive(true);
        }
      })
      .catch(() => {})
      .finally(() => clearTimeout(timer));
    return () => {
      clearTimeout(timer);
      ctrl.abort();
    };
  }, []);

  const visible = markets.filter((m) => cat === "all" || m.category === cat);

  // Math
  const c = Math.min(0.99, Math.max(0.01, yesCents / 100));
  const p = Math.min(0.99, Math.max(0.01, myProbPct / 100));
  const payoutMultiple = 1 / c;
  const edgePct = (p - c) * 100;
  const evPerDollar = p * (1 - c) - (1 - p) * c; // equals p - c
  const evRoiPct = (evPerDollar / c) * 100;
  const rawKelly = p > c ? (p - c) / (1 - c) : 0;
  const appliedKelly = Math.min(0.5, rawKelly * kellyFrac);
  const stakeUsd = bankroll * appliedKelly;
  const profitIfYes = stakeUsd * (payoutMultiple - 1);

  return (
    <div className="grid gap-5 lg:grid-cols-12">
      {/* Left: Market Board */}
      <div className="ap-card p-5 lg:col-span-7">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            {["all", "Crypto", "Macro", "DeFi & AI"].map((cName) => (
              <button
                key={cName}
                type="button"
                onClick={() => setCat(cName)}
                className={`min-h-[34px] rounded-lg px-3 text-xs font-semibold cursor-pointer ${
                  cat === cName
                    ? "bg-[var(--ap-ink)] text-white"
                    : "border border-[var(--ap-border)] bg-white text-[var(--ap-ink-muted)]"
                }`}
              >
                {cName === "all" ? (lang === "zh" ? "全部盘口" : "All Markets") : cName}
              </button>
            ))}
          </div>
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
              live
                ? "bg-[var(--ap-emerald-bg)] text-[var(--ap-emerald)]"
                : "bg-[var(--ap-surface-subtle)] text-[var(--ap-ink-muted)]"
            }`}
          >
            {live ? <Wifi className="h-3 w-3" /> : <Database className="h-3 w-3" />}
            {live ? "Polymarket Gamma Live" : lang === "zh" ? "加密核心题库" : "Curated Crypto Board"}
          </span>
        </div>

        <div className="mt-4 space-y-3">
          {visible.map((m) => {
            const yesPct = Math.round(m.yesPrice * 100);
            const mult = (1 / Math.max(0.01, m.yesPrice)).toFixed(2);
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => {
                  setSelectedTitle(m.question[lang]);
                  setYesCents(yesPct);
                  setMyProbPct(Math.min(95, yesPct + 8));
                }}
                className="w-full rounded-xl border border-[var(--ap-border)] bg-[var(--ap-bg)]/50 p-4 text-left transition-colors hover:border-[var(--ap-ink)] cursor-pointer"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[var(--ap-ink-subtle)]">
                  <span className="rounded bg-white px-2 py-0.5 font-semibold text-[var(--ap-ink-muted)] border border-[var(--ap-border)]">
                    {m.category}
                  </span>
                  <span className="font-mono-num">
                    Vol {fmtCompactUsd(m.volumeUsd)} · Ends {m.endDate}
                  </span>
                </div>
                <div className="mt-2 text-sm font-bold text-[var(--ap-ink)]">{m.question[lang]}</div>

                <div className="mt-3 flex items-center gap-3">
                  <div className="flex-1">
                    <div className="flex justify-between font-mono-num text-xs font-bold">
                      <span className="text-[var(--ap-emerald)]">YES {yesPct}¢ ({mult}×)</span>
                      <span className="text-[var(--ap-danger)]">NO {100 - yesPct}¢</span>
                    </div>
                    <div className="mt-1 flex h-2 overflow-hidden rounded-full bg-[var(--ap-danger)]/75">
                      <div className="bg-[var(--ap-emerald)]" style={{ width: `${yesPct}%` }} />
                    </div>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Right: Implied Probability & Kelly Criterion Sizer */}
      <div className="ap-card flex flex-col justify-between p-5 lg:col-span-5">
        <div className="space-y-4">
          <div>
            <h2 className="font-display text-lg font-semibold text-[var(--ap-ink)]">
              {lang === "zh" ? "隐含概率与凯利仓位计算器" : "Implied Probability & Kelly Sizer"}
            </h2>
            <p className="mt-1 line-clamp-2 text-xs text-[var(--ap-ink-muted)]">{selectedTitle}</p>
          </div>

          <label className="block text-xs">
            <span className="flex justify-between font-semibold text-[var(--ap-ink-muted)]">
              <span>{lang === "zh" ? "市场 YES 报价（美分 ¢）" : "Market YES Share Price (¢)"}</span>
              <span className="font-mono-num text-[var(--ap-ink)]">{yesCents}¢ (${c.toFixed(2)})</span>
            </span>
            <input
              type="range"
              min="2"
              max="98"
              value={yesCents}
              onChange={(e) => setYesCents(Number(e.target.value))}
              className="mt-1.5 w-full accent-[var(--ap-ink)]"
            />
          </label>

          <label className="block text-xs">
            <span className="flex justify-between font-semibold text-[var(--ap-ink-muted)]">
              <span>{lang === "zh" ? "你判断的真实胜率 (%)" : "Your Estimated True Probability (%)"}</span>
              <span className="font-mono-num text-[var(--ap-emerald)]">{myProbPct}%</span>
            </span>
            <input
              type="range"
              min="2"
              max="98"
              value={myProbPct}
              onChange={(e) => setMyProbPct(Number(e.target.value))}
              className="mt-1.5 w-full accent-[var(--ap-emerald)]"
            />
          </label>

          <div className="grid grid-cols-2 gap-3">
            <label className="text-xs">
              <span className="font-semibold text-[var(--ap-ink-muted)]">{lang === "zh" ? "策略总资金 ($)" : "Bankroll ($)"}</span>
              <input
                type="number"
                min="50"
                step="100"
                value={bankroll}
                onChange={(e) => setBankroll(Math.max(0, Number(e.target.value) || 0))}
                className="font-mono-num mt-1 min-h-[38px] w-full rounded-lg border border-[var(--ap-border-strong)] bg-[var(--ap-bg)] px-3 text-sm font-semibold"
              />
            </label>
            <div className="text-xs">
              <span className="font-semibold text-[var(--ap-ink-muted)]">{lang === "zh" ? "凯利系数" : "Kelly Mode"}</span>
              <div className="mt-1 flex rounded-lg border border-[var(--ap-border)] bg-[var(--ap-bg)] p-0.5">
                {([0.25, 0.5, 1] as const).map((kf) => (
                  <button
                    key={kf}
                    type="button"
                    onClick={() => setKellyFrac(kf)}
                    className={`min-h-[32px] flex-1 rounded font-mono-num text-[11px] font-bold cursor-pointer ${
                      kellyFrac === kf ? "bg-[var(--ap-ink)] text-white" : "text-[var(--ap-ink-muted)]"
                    }`}
                  >
                    {kf === 1 ? "1×" : `${kf}×`}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-[var(--ap-border)] bg-[var(--ap-bg)] p-4 text-xs space-y-2">
            <div className="flex justify-between">
              <span className="text-[var(--ap-ink-muted)]">{lang === "zh" ? "毛赔付倍率 (Decimal Odds)" : "Gross Payout Multiple"}</span>
              <span className="font-mono-num font-bold text-[var(--ap-ink)]">{payoutMultiple.toFixed(2)}×</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--ap-ink-muted)]">{lang === "zh" ? "概率优势 (Edge)" : "Probability Edge"}</span>
              <span className={`font-mono-num font-bold ${edgePct > 0 ? "text-[var(--ap-emerald)]" : "text-[var(--ap-danger)]"}`}>
                {edgePct >= 0 ? "+" : ""}
                {edgePct.toFixed(1)}%
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--ap-ink-muted)]">{lang === "zh" ? "期望收益率 (EV %)" : "Expected Value (EV %)"}</span>
              <span className={`font-mono-num font-bold ${evRoiPct > 0 ? "text-[var(--ap-emerald)]" : "text-[var(--ap-danger)]"}`}>
                {evRoiPct >= 0 ? "+" : ""}
                {evRoiPct.toFixed(1)}%
              </span>
            </div>
            <div className="flex justify-between border-t border-[var(--ap-border)] pt-2">
              <span className="font-semibold text-[var(--ap-ink)]">{lang === "zh" ? "建议仓位占比 / 金额" : "Recommended Kelly Stake"}</span>
              <span className="font-mono-num font-bold text-[var(--ap-emerald)]">
                {(appliedKelly * 100).toFixed(1)}% · ${stakeUsd.toFixed(0)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--ap-ink-muted)]">{lang === "zh" ? "若押中 YES 净赚" : "Net Profit if YES Wins"}</span>
              <span className="font-mono-num font-bold text-[var(--ap-ink)]">+${profitIfYes.toFixed(0)}</span>
            </div>
          </div>
        </div>

        <a
          href={ailgnsUrl("topics")}
          target="_blank"
          rel="noopener noreferrer"
          className="ap-btn-primary mt-5 w-full text-xs"
        >
          <Scale className="h-3.5 w-3.5" />
          {lang === "zh" ? "前往 AiLGNS 热点话题与社区共识" : "Join AiLGNS Topics & Consensus"}
          <ArrowUpRight className="h-3.5 w-3.5" />
        </a>
      </div>
    </div>
  );
}
