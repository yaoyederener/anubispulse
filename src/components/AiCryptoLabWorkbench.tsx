"use client";

import { useEffect, useMemo, useState } from "react";
import {
  ArrowUpRight,
  Bot,
  Check,
  Copy,
  Download,
  Flame,
  Lock,
  RefreshCw,
  Share2,
  ShieldCheck,
  TrendingDown,
  Unlock,
} from "lucide-react";
import type { LabProduct, LiveSnapshot } from "@/lib/data";
import { ailgnsUrl, fmtNum, fmtUsd, normalizeAilgnsUrl, type Lang } from "@/lib/i18n";
import {
  TREASURY_ADDRESS,
  exportJsonDownload,
  verifyTreasuryTxOnAnubis,
} from "@/lib/treasury";

interface ModelPricing {
  id: string;
  name: string;
  vendor: string;
  inPerM: number; // USD per 1M input tokens
  outPerM: number; // USD per 1M output tokens
  cacheDisc: number; // fraction discount on cached input
  tag: string;
}

const FRONTIER_MODELS: ModelPricing[] = [
  { id: "qwen4_local", name: "Mac M5 Local Qwen4", vendor: "Local ¥0", inPerM: 0.0, outPerM: 0.0, cacheDisc: 1.0, tag: "¥0 自建" },
  { id: "deepseek_v4", name: "DeepSeek V4 Pro", vendor: "DeepSeek", inPerM: 0.35, outPerM: 1.4, cacheDisc: 0.75, tag: "性价比王" },
  { id: "muse_spark", name: "Meta Muse Spark 1.3", vendor: "Meta", inPerM: 0.45, outPerM: 1.6, cacheDisc: 0.65, tag: "创意 UX" },
  { id: "gemini_4", name: "Gemini 4 Neon", vendor: "Google", inPerM: 0.9, outPerM: 3.2, cacheDisc: 0.75, tag: "多模态/GEO" },
  { id: "grok_47", name: "Grok 4.7 xHigh", vendor: "xAI", inPerM: 2.5, outPerM: 10.0, cacheDisc: 0.6, tag: "实时热点" },
  { id: "claude_fable", name: "Claude Fable 5.2", vendor: "Anthropic", inPerM: 4.0, outPerM: 18.0, cacheDisc: 0.85, tag: "顶级架构" },
  { id: "gpt_astra", name: "GPT-6.3 Astra", vendor: "OpenAI", inPerM: 5.0, outPerM: 20.0, cacheDisc: 0.8, tag: "旗舰推理" },
];

interface LivePerpMarket {
  n: string;
  px: number;
  chg: number;
  vol: number;
}

function drawScoreCardPng(
  title: string,
  headline: string,
  lines: string[],
  footer: string,
  filename: string
) {
  const c = document.createElement("canvas");
  c.width = 1080;
  c.height = 640;
  const ctx = c.getContext("2d");
  if (!ctx) return;

  // Swiss editorial dark slate card with emerald telemetry accent
  const grad = ctx.createLinearGradient(0, 0, 1080, 640);
  grad.addColorStop(0, "#0B1220");
  grad.addColorStop(1, "#111B2E");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1080, 640);

  ctx.strokeStyle = "rgba(52,211,153,0.35)";
  ctx.lineWidth = 2;
  ctx.strokeRect(32, 32, 1016, 576);

  ctx.fillStyle = "#34D399";
  ctx.font = "600 22px -apple-system, BlinkMacSystemFont, sans-serif";
  ctx.fillText("ANUBISPULSE AI × CRYPTO LAB", 64, 92);

  ctx.fillStyle = "#F8FAFC";
  ctx.font = "700 40px -apple-system, BlinkMacSystemFont, sans-serif";
  ctx.fillText(title.slice(0, 38), 64, 152);

  ctx.fillStyle = "#34D399";
  ctx.font = "800 54px -apple-system, BlinkMacSystemFont, sans-serif";
  ctx.fillText(headline.slice(0, 32), 64, 240);

  ctx.fillStyle = "#CBD5E1";
  ctx.font = "500 26px -apple-system, BlinkMacSystemFont, sans-serif";
  lines.slice(0, 5).forEach((ln, idx) => {
    ctx.fillText(ln.slice(0, 58), 64, 316 + idx * 46);
  });

  ctx.fillStyle = "#64748B";
  ctx.font = "500 20px monospace";
  ctx.fillText(footer.slice(0, 74), 64, 576);

  const link = document.createElement("a");
  link.download = filename;
  link.href = c.toDataURL("image/png");
  link.click();
}

function TreasuryProPanel({
  lang,
  slug,
  proDai,
  onExport,
}: {
  lang: Lang;
  slug: string;
  proDai: number;
  onExport: () => void;
}) {
  const [txHash, setTxHash] = useState("");
  const [unlocked, setUnlocked] = useState(false);
  const [checking, setChecking] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    try {
      if (localStorage.getItem(`ap_pro_${slug}`) === "1") setUnlocked(true);
    } catch {
      // ignore storage errors
    }
  }, [slug]);

  const isZh = lang === "zh";

  async function handleVerify() {
    if (!txHash.trim()) return;
    setChecking(true);
    setStatusMsg("");
    const res = await verifyTreasuryTxOnAnubis(txHash);
    setChecking(false);
    if (res.ok) {
      setUnlocked(true);
      try {
        localStorage.setItem(`ap_pro_${slug}`, "1");
      } catch {
        // ignore
      }
      setStatusMsg(
        isZh
          ? `✅ 链上核验通过（实收 ${res.amountDai?.toFixed(2)} DAI），已永久解锁本机 Pro 报告导出！`
          : `✅ Verified on-chain (${res.amountDai?.toFixed(2)} DAI received). Pro JSON export unlocked!`
      );
    } else {
      setStatusMsg(`⚠️ ${res.reason}`);
    }
  }

  return (
    <div className="mt-6 rounded-xl border border-[var(--ap-border)] bg-[var(--ap-surface-subtle)] p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-sm font-semibold text-[var(--ap-ink)]">
          {unlocked ? (
            <Unlock className="h-4 w-4 text-[var(--ap-emerald)]" />
          ) : (
            <Lock className="h-4 w-4 text-[var(--ap-ink-muted)]" />
          )}
          <span>
            {isZh
              ? `非托管 Pro 报告导出 / 零私钥链上打赏（${proDai} DAI · Anubis 6714）`
              : `Non-Custodial Pro JSON Export / Direct Sponsor (${proDai} DAI · Anubis 6714)`}
          </span>
        </div>
        {unlocked && (
          <button
            type="button"
            onClick={onExport}
            className="ap-btn-primary text-xs"
          >
            <Download className="h-3.5 w-3.5" />
            {isZh ? "下载 Pro JSON 分析报告" : "Download Pro JSON Report"}
          </button>
        )}
      </div>

      {!unlocked && (
        <div className="mt-3 space-y-3 text-xs text-[var(--ap-ink-muted)]">
          <p className="leading-relaxed">
            {isZh
              ? `基础功能永久免费免连钱包。如需导出结构化 JSON 数据报告或赞助本 AI 实验室，请用您自己的钱包向唯一公开收款地址转入 ${proDai} DAI（Anubis 链 6714），粘贴交易哈希即可由公开 RPC 只读验签解锁（零私钥、零托管）。`
              : `Core simulator is 100% free with zero wallet required. To unlock structured Pro JSON exports or sponsor this lab, send ${proDai} DAI (Anubis Chain 6714) directly to the immutable treasury below and paste your tx hash for read-only RPC verification.`}
          </p>
          <div className="flex flex-wrap items-center gap-2 rounded-lg border border-[var(--ap-border)] bg-[var(--ap-surface)] px-3 py-2 font-mono text-[11px] text-[var(--ap-ink)]">
            <span className="break-all">{TREASURY_ADDRESS}</span>
            <button
              type="button"
              onClick={() => {
                navigator.clipboard?.writeText(TREASURY_ADDRESS).catch(() => {});
                setCopied(true);
                setTimeout(() => setCopied(false), 1600);
              }}
              className="ml-auto inline-flex items-center gap-1 rounded-md border border-[var(--ap-border)] px-2 py-1 text-[11px] font-semibold hover:border-[var(--ap-emerald)]"
            >
              {copied ? <Check className="h-3 w-3 text-[var(--ap-emerald)]" /> : <Copy className="h-3 w-3" />}
              {copied ? (isZh ? "已复制" : "Copied") : (isZh ? "复制收款地址" : "Copy Treasury")}
            </button>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              type="text"
              value={txHash}
              onChange={(e) => setTxHash(e.target.value)}
              placeholder={isZh ? "粘贴 Anubis 链交易哈希 0x..." : "Paste Anubis Chain tx hash 0x..."}
              className="min-h-[40px] flex-1 rounded-lg border border-[var(--ap-border-strong)] bg-[var(--ap-surface)] px-3 font-mono text-xs text-[var(--ap-ink)] outline-none focus:border-[var(--ap-emerald)]"
            />
            <button
              type="button"
              disabled={checking || !txHash.trim()}
              onClick={handleVerify}
              className="ap-btn-primary min-h-[40px] text-xs disabled:opacity-50"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              {checking
                ? isZh ? "RPC 核验中…" : "Verifying…"
                : isZh ? "链上哈希验签解锁" : "Verify Hash & Unlock"}
            </button>
          </div>
          {statusMsg && <p className="font-medium text-[var(--ap-ink)]">{statusMsg}</p>}
        </div>
      )}
    </div>
  );
}

export function AiCryptoLabWorkbench({
  lang,
  snap,
  product,
}: {
  lang: Lang;
  snap: LiveSnapshot;
  product: LabProduct;
}) {
  const isZh = lang === "zh";
  const loc = product.locales[lang];

  // --- State for Product #1: Agent Burn Rate ---
  const [dailyTasks, setDailyTasks] = useState<number>(300);
  const [inTokens, setInTokens] = useState<number>(8000);
  const [outTokens, setOutTokens] = useState<number>(1500);
  const [cacheHitPct, setCacheHitPct] = useState<number>(60);
  const [retryMult, setRetryMult] = useState<number>(1.35);
  const [primaryModel, setPrimaryModel] = useState<string>("gpt_astra");
  const [routedModel, setRoutedModel] = useState<string>("deepseek_v4");
  const [copiedShare, setCopiedShare] = useState(false);

  // --- State for Product #2: Perp Stress & Crash Exit OTC ---
  const [stressTab, setStressTab] = useState<"perp" | "otc">("perp");
  const [liveMarkets, setLiveMarkets] = useState<LivePerpMarket[]>([]);
  const [liveUpdated, setLiveUpdated] = useState<string>(snap.updated_utc);
  const [isStale, setIsStale] = useState<boolean>(false);
  const [perpSym, setPerpSym] = useState<string>("BTC");
  const [perpSide, setPerpSide] = useState<"long" | "short">("long");
  const [perpMargin, setPerpMargin] = useState<string>("2000");
  const [perpLev, setPerpLev] = useState<number>(10);
  const [exitAsset, setExitAsset] = useState<"lgns" | "ailgns">("lgns");
  const [exitQty, setExitQty] = useState<string>("100000");
  const [exitDexTax, setExitDexTax] = useState<number>(48);

  // --- State for Dynamic Declarative Future AI Products ---
  const [dynInputs, setDynInputs] = useState<Record<string, number>>(() => {
    const init: Record<string, number> = {};
    for (const inp of product.inputs || []) init[inp.id] = inp.default;
    return init;
  });

  useEffect(() => {
    if (product.kind !== "perp_stress_otc") return;
    let active = true;
    fetch("https://ailgns.dev/api/perp?a=markets")
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { markets?: LivePerpMarket[] } | null) => {
        if (!active || !d || !Array.isArray(d.markets)) return;
        const keep = d.markets.filter((m) =>
          ["BTC", "ETH", "SOL", "NEAR", "PAXG", "HYPE"].includes(m.n)
        );
        if (keep.length) {
          setLiveMarkets(keep);
          setLiveUpdated(new Date().toISOString().replace(/\.\d+Z$/, "Z"));
          setIsStale(false);
        }
      })
      .catch(() => {
        if (active) setIsStale(true);
      });
    return () => {
      active = false;
    };
  }, [product.kind]);

  // --- Product #1 calculations ---
  const modelCosts = useMemo(() => {
    const monthlyTasks = Math.max(1, dailyTasks) * 30;
    const effCalls = monthlyTasks * Math.max(1, retryMult);
    const cacheRatio = Math.max(0, Math.min(0.95, cacheHitPct / 100));
    return FRONTIER_MODELS.map((m) => {
      const effInRate = m.inPerM * (1 - cacheRatio * m.cacheDisc);
      const perTask = (inTokens / 1e6) * effInRate * retryMult + (outTokens / 1e6) * m.outPerM * retryMult;
      const per1k = perTask * 1000;
      const monthly = (inTokens / 1e6) * effInRate * effCalls + (outTokens / 1e6) * m.outPerM * effCalls;
      return { ...m, per1k, monthly };
    }).sort((a, b) => a.monthly - b.monthly);
  }, [dailyTasks, inTokens, outTokens, cacheHitPct, retryMult]);

  const baseModelObj = modelCosts.find((m) => m.id === primaryModel) || modelCosts[modelCosts.length - 1];
  const optModelObj = modelCosts.find((m) => m.id === routedModel) || modelCosts[1];
  const monthlySaved = Math.max(0, baseModelObj.monthly - optModelObj.monthly);
  const annualSaved = monthlySaved * 12;
  const maxCost = Math.max(1, ...modelCosts.map((m) => m.monthly));

  // --- Product #2 calculations ---
  const fallbackMarkets: LivePerpMarket[] = [
    { n: "BTC", px: snap.macro_crypto?.BTC?.price_usd || 43784, chg: snap.macro_crypto?.BTC?.change_24h_pct || -3.68, vol: 4000e6 },
    { n: "ETH", px: snap.macro_crypto?.ETH?.price_usd || 1352, chg: snap.macro_crypto?.ETH?.change_24h_pct || -3.9, vol: 2000e6 },
    { n: "SOL", px: snap.macro_crypto?.SOL?.price_usd || 53.8, chg: snap.macro_crypto?.SOL?.change_24h_pct || -4.21, vol: 800e6 },
    { n: "NEAR", px: 1.95, chg: -7.3, vol: 23e6 },
    { n: "PAXG", px: 3608, chg: -2.6, vol: 90e6 },
  ];
  const activeMarkets = liveMarkets.length ? liveMarkets : fallbackMarkets;
  const curMkt = activeMarkets.find((m) => m.n === perpSym) || activeMarkets[0];
  const marginNum = Math.max(10, Number(perpMargin) || 0);
  const notional = marginNum * perpLev;
  const mmr = 0.005; // 0.5% maintenance margin estimate
  const distToLiq = Math.max(0.5, (1 / perpLev - mmr) * 100);
  const liqPrice =
    perpSide === "long"
      ? Math.max(0, curMkt.px * (1 - distToLiq / 100))
      : curMkt.px * (1 + distToLiq / 100);
  const shocks = [-30, -15, -5, 15, 30].map((pct) => {
    const newPx = curMkt.px * (1 + pct / 100);
    const dir = perpSide === "long" ? 1 : -1;
    const rawPnl = notional * (pct / 100) * dir;
    const liqHit = perpSide === "long" ? newPx <= liqPrice : newPx >= liqPrice;
    return {
      pct,
      newPx,
      pnl: liqHit ? -marginNum : rawPnl,
      liqHit,
    };
  });

  const qtyNum = Math.max(0, Number(exitQty) || 0);
  const spotPx = exitAsset === "lgns" ? snap.anubis.lgns_price_dai : snap.anubis.ailgns_price_dai;
  const grossDai = qtyNum * spotPx;
  const dexNetDai = grossDai * (1 - (exitAsset === "lgns" ? (exitDexTax + 0.3) / 100 : 0.003));
  const otcMakerDai = grossDai;
  const otcTakerDai = grossDai * 0.99;
  const savedExitDai = Math.max(0, otcMakerDai - dexNetDai);

  function handleCopyShare(text: string) {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedShare(true);
    setTimeout(() => setCopiedShare(false), 1800);
  }

  return (
    <div className="ap-card overflow-hidden">
      <div className="border-b border-[var(--ap-border)] bg-[var(--ap-surface-subtle)] px-5 py-4 sm:px-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full border border-[var(--ap-emerald-border)] bg-[var(--ap-emerald-bg)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--ap-emerald)]">
              <Flame className="h-3 w-3" />
              {isZh ? "6 大模型联席选题 · 实时互动工具" : "6-Model Council Pick · Live Interactive"}
            </span>
            {product.council_sponsors.slice(0, 3).map((m) => (
              <span
                key={m}
                className="rounded-full border border-[var(--ap-border)] bg-[var(--ap-surface)] px-2 py-0.5 text-[11px] font-medium text-[var(--ap-ink-muted)]"
              >
                {m}
              </span>
            ))}
          </div>
          <span className="font-mono text-[11px] text-[var(--ap-ink-subtle)]">
            UTC: {liveUpdated}
            {isStale ? (isZh ? " (快照降级)" : " (snapshot)") : ""}
          </span>
        </div>
      </div>

      <div className="p-5 sm:p-7">
        {/* === PRODUCT #1: AI AGENT BURN RATE === */}
        {product.kind === "agent_burn" && (
          <div className="grid gap-8 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-5">
              <div>
                <div className="mb-1 flex justify-between text-xs font-semibold">
                  <span>{isZh ? "每日 Agent 任务数" : "Daily Agent Tasks"}</span>
                  <span className="font-mono text-[var(--ap-emerald)]">{fmtNum(dailyTasks)} / day</span>
                </div>
                <input
                  type="range"
                  min={20}
                  max={5000}
                  step={20}
                  value={dailyTasks}
                  onChange={(e) => setDailyTasks(Number(e.target.value))}
                  className="w-full accent-[var(--ap-emerald)]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold">
                    {isZh ? "单次输入 Tokens" : "Input Tokens / Task"}
                  </label>
                  <input
                    type="number"
                    min={500}
                    max={200000}
                    step={500}
                    value={inTokens}
                    onChange={(e) => setInTokens(Math.max(100, Number(e.target.value) || 0))}
                    className="w-full rounded-lg border border-[var(--ap-border-strong)] bg-[var(--ap-surface)] px-3 py-2 font-mono text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">
                    {isZh ? "单次输出 Tokens" : "Output Tokens / Task"}
                  </label>
                  <input
                    type="number"
                    min={100}
                    max={32000}
                    step={100}
                    value={outTokens}
                    onChange={(e) => setOutTokens(Math.max(50, Number(e.target.value) || 0))}
                    className="w-full rounded-lg border border-[var(--ap-border-strong)] bg-[var(--ap-surface)] px-3 py-2 font-mono text-sm"
                  />
                </div>
              </div>

              <div>
                <div className="mb-1 flex justify-between text-xs font-semibold">
                  <span>{isZh ? "Prompt Cache 命中率" : "Prompt Cache Hit Rate"}</span>
                  <span className="font-mono">{cacheHitPct}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={90}
                  step={5}
                  value={cacheHitPct}
                  onChange={(e) => setCacheHitPct(Number(e.target.value))}
                  className="w-full accent-[var(--ap-emerald)]"
                />
              </div>

              <div>
                <div className="mb-1 flex justify-between text-xs font-semibold">
                  <span>{isZh ? "多步循环 / 重试膨胀倍数" : "Agent Loop / Retry Multiplier"}</span>
                  <span className="font-mono">{retryMult.toFixed(2)}x</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={4}
                  step={0.05}
                  value={retryMult}
                  onChange={(e) => setRetryMult(Number(e.target.value))}
                  className="w-full accent-[var(--ap-emerald)]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold">
                    {isZh ? "原主力模型" : "Baseline Model"}
                  </label>
                  <select
                    value={primaryModel}
                    onChange={(e) => setPrimaryModel(e.target.value)}
                    className="w-full rounded-lg border border-[var(--ap-border-strong)] bg-[var(--ap-surface)] px-2.5 py-2 text-xs font-semibold"
                  >
                    {FRONTIER_MODELS.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">
                    {isZh ? "优化路由模型" : "Optimized Route"}
                  </label>
                  <select
                    value={routedModel}
                    onChange={(e) => setRoutedModel(e.target.value)}
                    className="w-full rounded-lg border border-[var(--ap-border-strong)] bg-[var(--ap-surface)] px-2.5 py-2 text-xs font-semibold"
                  >
                    {FRONTIER_MODELS.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <div className="space-y-5 lg:col-span-7">
              <div className="grid gap-3 sm:grid-cols-3">
                <div className="rounded-xl border border-[var(--ap-emerald-border)] bg-[var(--ap-emerald-bg)] p-4">
                  <div className="text-[11px] font-semibold text-[var(--ap-emerald)]">
                    {isZh ? "每月立省 AI 算力费" : "Monthly AI Savings"}
                  </div>
                  <div className="mt-1 font-mono text-2xl font-bold text-[var(--ap-ink)]">
                    {fmtUsd(monthlySaved, 0)}
                  </div>
                  <div className="mt-0.5 text-[11px] text-[var(--ap-ink-muted)]">
                    {isZh ? `年省 ${fmtUsd(annualSaved, 0)}` : `${fmtUsd(annualSaved, 0)} / year`}
                  </div>
                </div>
                <div className="rounded-xl border border-[var(--ap-border)] bg-[var(--ap-surface-subtle)] p-4">
                  <div className="text-[11px] font-semibold text-[var(--ap-ink-muted)]">
                    {baseModelObj.name}
                  </div>
                  <div className="mt-1 font-mono text-xl font-bold text-[var(--ap-ink)]">
                    {fmtUsd(baseModelObj.monthly, 0)}/mo
                  </div>
                  <div className="mt-0.5 font-mono text-[11px] text-[var(--ap-ink-subtle)]">
                    {fmtUsd(baseModelObj.per1k, 2)} / 1k tasks
                  </div>
                </div>
                <div className="rounded-xl border border-[var(--ap-border)] bg-[var(--ap-surface-subtle)] p-4">
                  <div className="text-[11px] font-semibold text-[var(--ap-ink-muted)]">
                    {optModelObj.name}
                  </div>
                  <div className="mt-1 font-mono text-xl font-bold text-[var(--ap-emerald)]">
                    {fmtUsd(optModelObj.monthly, 0)}/mo
                  </div>
                  <div className="mt-0.5 font-mono text-[11px] text-[var(--ap-ink-subtle)]">
                    {fmtUsd(optModelObj.per1k, 2)} / 1k tasks
                  </div>
                </div>
              </div>

              {/* 7-Model Bar Chart */}
              <div className="space-y-2.5">
                {modelCosts.map((m) => (
                  <div key={m.id} className="rounded-lg border border-[var(--ap-border)] p-2.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-[var(--ap-ink)]">
                        {m.name}{" "}
                        <span className="ml-1 rounded bg-[var(--ap-surface-subtle)] px-1.5 py-0.5 text-[10px] text-[var(--ap-ink-muted)]">
                          {m.tag}
                        </span>
                      </span>
                      <span className="font-mono font-bold text-[var(--ap-ink)]">
                        {m.monthly === 0 ? "$0 (Local)" : `${fmtUsd(m.monthly, 1)}/mo`}
                      </span>
                    </div>
                    <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-[var(--ap-surface-subtle)]">
                      <div
                        className="h-full rounded-full bg-[var(--ap-emerald)] transition-all"
                        style={{ width: `${Math.max(2, Math.round((m.monthly / maxCost) * 100))}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              {/* Shareable Card + Single Contextual CTA */}
              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={() =>
                    drawScoreCardPng(
                      loc.shortName,
                      `SAVE ${fmtUsd(annualSaved, 0)} / YR`,
                      [
                        `Workload: ${fmtNum(dailyTasks)} tasks/day | ${fmtNum(inTokens)} in / ${fmtNum(outTokens)} out`,
                        `Baseline (${baseModelObj.name}): ${fmtUsd(baseModelObj.monthly, 1)}/mo`,
                        `Optimized (${optModelObj.name}): ${fmtUsd(optModelObj.monthly, 1)}/mo`,
                        `Cache Hit: ${cacheHitPct}% | Retry Mult: ${retryMult.toFixed(2)}x`,
                      ],
                      "anubispulse.com/zh/lab/agent-burn-rate/  |  ailgns.dev",
                      "anubispulse-agent-burn-card.png"
                    )
                  }
                  className="ap-btn-secondary text-xs"
                >
                  <Share2 className="h-3.5 w-3.5" />
                  {isZh ? "生成晒省钱 PNG 卡片" : "Download Share Card PNG"}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    handleCopyShare(
                      `🤖 AI Agent 算力账单实测：日跑 ${dailyTasks} 任务，从 ${baseModelObj.name} (${fmtUsd(baseModelObj.monthly, 0)}/月) 切换到 ${optModelObj.name} (${fmtUsd(optModelObj.monthly, 0)}/月)，一年立省 ${fmtUsd(annualSaved, 0)}！免费测算：https://anubispulse.com/${lang}/lab/agent-burn-rate/`
                    )
                  }
                  className="ap-btn-secondary text-xs"
                >
                  {copiedShare ? <Check className="h-3.5 w-3.5 text-[var(--ap-emerald)]" /> : <Copy className="h-3.5 w-3.5" />}
                  {copiedShare ? (isZh ? "已复制战绩" : "Copied") : (isZh ? "一键复制分享文案" : "Copy Share Text")}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* === PRODUCT #2: PERP STRESS & CRASH EXIT OTC === */}
        {product.kind === "perp_stress_otc" && (
          <div>
            <div className="mb-5 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setStressTab("perp")}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-4 py-2 text-xs font-semibold ${
                  stressTab === "perp"
                    ? "border-[var(--ap-ink)] bg-[var(--ap-ink)] text-white"
                    : "border-[var(--ap-border)] bg-[var(--ap-surface)] text-[var(--ap-ink-muted)]"
                }`}
              >
                <TrendingDown className="h-3.5 w-3.5" />
                {isZh ? "永续合约爆仓与暴跌压力矩阵" : "Perp Liquidation Stress Matrix"}
              </button>
              <button
                type="button"
                onClick={() => setStressTab("otc")}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-4 py-2 text-xs font-semibold ${
                  stressTab === "otc"
                    ? "border-[var(--ap-ink)] bg-[var(--ap-ink)] text-white"
                    : "border-[var(--ap-border)] bg-[var(--ap-surface)] text-[var(--ap-ink-muted)]"
                }`}
              >
                <RefreshCw className="h-3.5 w-3.5" />
                {isZh ? "暴跌大额退出 · DEX 卖税 vs OTC 实得" : "Crash Exit · DEX Tax vs OTC Net"}
              </button>
            </div>

            {stressTab === "perp" ? (
              <div className="grid gap-8 lg:grid-cols-12">
                <div className="space-y-4 lg:col-span-5">
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold">
                      {isZh ? "选择永续标的（Hyperliquid 实时价）" : "Select Perp Asset (Live Mark)"}
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {activeMarkets.slice(0, 6).map((m) => (
                        <button
                          key={m.n}
                          type="button"
                          onClick={() => setPerpSym(m.n)}
                          className={`rounded-lg border px-2.5 py-2 text-left text-xs ${
                            perpSym === m.n
                              ? "border-[var(--ap-emerald)] bg-[var(--ap-emerald-bg)] font-bold"
                              : "border-[var(--ap-border)] bg-[var(--ap-surface)]"
                          }`}
                        >
                          <div className="font-mono font-bold">{m.n}</div>
                          <div className="font-mono text-[11px] text-[var(--ap-ink-muted)]">
                            ${m.px >= 100 ? fmtNum(Math.round(m.px)) : m.px.toFixed(2)}
                          </div>
                          <div className={`font-mono text-[10px] ${m.chg < 0 ? "text-rose-600" : "text-emerald-600"}`}>
                            {m.chg >= 0 ? "+" : ""}
                            {m.chg.toFixed(2)}%
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    {(["long", "short"] as const).map((side) => (
                      <button
                        key={side}
                        type="button"
                        onClick={() => setPerpSide(side)}
                        className={`rounded-lg border py-2 text-xs font-bold ${
                          perpSide === side
                            ? side === "long"
                              ? "border-emerald-600 bg-emerald-600 text-white"
                              : "border-rose-600 bg-rose-600 text-white"
                            : "border-[var(--ap-border)] text-[var(--ap-ink-muted)]"
                        }`}
                      >
                        {side === "long" ? (isZh ? "做多 Long" : "Long") : (isZh ? "做空 Short" : "Short")}
                      </button>
                    ))}
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-semibold">
                      {isZh ? "保证金 (USDC / DAI)" : "Position Margin (USD)"}
                    </label>
                    <input
                      type="number"
                      min={10}
                      value={perpMargin}
                      onChange={(e) => setPerpMargin(e.target.value)}
                      className="w-full rounded-lg border border-[var(--ap-border-strong)] bg-[var(--ap-surface)] px-3 py-2 font-mono text-sm"
                    />
                  </div>

                  <div>
                    <div className="mb-1 flex justify-between text-xs font-semibold">
                      <span>{isZh ? "杠杆倍数" : "Leverage"}</span>
                      <span className="font-mono text-[var(--ap-emerald)]">{perpLev}x ({fmtUsd(notional, 0)})</span>
                    </div>
                    <input
                      type="range"
                      min={1}
                      max={40}
                      step={1}
                      value={perpLev}
                      onChange={(e) => setPerpLev(Number(e.target.value))}
                      className="w-full accent-[var(--ap-emerald)]"
                    />
                  </div>
                </div>

                <div className="space-y-4 lg:col-span-7">
                  <div className="grid gap-3 sm:grid-cols-3">
                    <div className="rounded-xl border border-rose-200 bg-rose-50/70 p-4">
                      <div className="text-[11px] font-semibold text-rose-700">
                        {isZh ? "预估强平爆仓价" : "Est. Liquidation Price"}
                      </div>
                      <div className="mt-1 font-mono text-xl font-bold text-rose-700">
                        ${liqPrice >= 100 ? fmtNum(Math.round(liqPrice)) : liqPrice.toFixed(3)}
                      </div>
                      <div className="mt-0.5 text-[11px] text-rose-600">
                        {isZh ? `抗跌/抗涨空间 ${distToLiq.toFixed(1)}%` : `${distToLiq.toFixed(1)}% buffer`}
                      </div>
                    </div>
                    <div className="rounded-xl border border-[var(--ap-border)] bg-[var(--ap-surface-subtle)] p-4">
                      <div className="text-[11px] font-semibold text-[var(--ap-ink-muted)]">
                        {isZh ? "名义仓位规模" : "Notional Size"}
                      </div>
                      <div className="mt-1 font-mono text-xl font-bold">{fmtUsd(notional, 0)}</div>
                      <div className="mt-0.5 text-[11px] text-[var(--ap-ink-subtle)]">
                        {perpSym} {perpSide.toUpperCase()} {perpLev}x
                      </div>
                    </div>
                    <div className="rounded-xl border border-[var(--ap-border)] bg-[var(--ap-surface-subtle)] p-4">
                      <div className="text-[11px] font-semibold text-[var(--ap-ink-muted)]">
                        {isZh ? "当前参考价" : "Reference Mark"}
                      </div>
                      <div className="mt-1 font-mono text-xl font-bold">
                        ${curMkt.px >= 100 ? fmtNum(Math.round(curMkt.px)) : curMkt.px.toFixed(3)}
                      </div>
                      <div className="mt-0.5 font-mono text-[11px] text-[var(--ap-ink-subtle)]">
                        24h {curMkt.chg >= 0 ? "+" : ""}
                        {curMkt.chg.toFixed(2)}%
                      </div>
                    </div>
                  </div>

                  <div className="overflow-x-auto rounded-xl border border-[var(--ap-border)]">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-[var(--ap-surface-subtle)] text-[var(--ap-ink-muted)]">
                        <tr>
                          <th className="px-3.5 py-2.5">{isZh ? "极端行情冲击" : "Price Shock"}</th>
                          <th className="px-3.5 py-2.5">{isZh ? "目标价格" : "Shock Price"}</th>
                          <th className="px-3.5 py-2.5 text-right">{isZh ? "预估盈亏 / 状态" : "Est. PnL / Status"}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[var(--ap-border)]">
                        {shocks.map((s) => (
                          <tr key={s.pct}>
                            <td className="px-3.5 py-2.5 font-mono font-semibold">
                              {s.pct > 0 ? `+${s.pct}%` : `${s.pct}%`}
                            </td>
                            <td className="px-3.5 py-2.5 font-mono">
                              ${s.newPx >= 100 ? fmtNum(Math.round(s.newPx)) : s.newPx.toFixed(3)}
                            </td>
                            <td
                              className={`px-3.5 py-2.5 text-right font-mono font-bold ${
                                s.liqHit ? "text-rose-600" : s.pnl >= 0 ? "text-emerald-600" : "text-amber-700"
                              }`}
                            >
                              {s.liqHit
                                ? isZh ? `💥 触发爆仓 (-${fmtUsd(marginNum, 0)})` : `💥 LIQUIDATED (-${fmtUsd(marginNum, 0)})`
                                : `${s.pnl >= 0 ? "+" : ""}${fmtUsd(s.pnl, 0)}`}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <div className="flex flex-wrap gap-2.5">
                    <button
                      type="button"
                      onClick={() =>
                        drawScoreCardPng(
                          `${perpSym} ${perpLev}x ${perpSide.toUpperCase()} STRESS TEST`,
                          `LIQ: $${liqPrice >= 100 ? fmtNum(Math.round(liqPrice)) : liqPrice.toFixed(2)}`,
                          [
                            `Margin: ${fmtUsd(marginNum, 0)} | Notional: ${fmtUsd(notional, 0)} | Buffer: ${distToLiq.toFixed(1)}%`,
                            `Mark Price: $${curMkt.px.toFixed(2)} (24h ${curMkt.chg >= 0 ? "+" : ""}${curMkt.chg.toFixed(2)}%)`,
                            `-15% Shock: ${shocks[1].liqHit ? "LIQUIDATED" : fmtUsd(shocks[1].pnl, 0)}`,
                            `+15% Shock: ${shocks[3].liqHit ? "LIQUIDATED" : "+" + fmtUsd(shocks[3].pnl, 0)}`,
                          ],
                          "anubispulse.com/zh/lab/perp-stress-otc-calc/  |  ailgns.dev",
                          `anubispulse-${perpSym.toLowerCase()}-stress.png`
                        )
                      }
                      className="ap-btn-secondary text-xs"
                    >
                      <Share2 className="h-3.5 w-3.5" />
                      {isZh ? "生成爆仓压力分享图" : "Download Stress Card PNG"}
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="grid gap-8 lg:grid-cols-12">
                <div className="space-y-4 lg:col-span-5">
                  <div className="grid grid-cols-2 gap-2">
                    {(["lgns", "ailgns"] as const).map((k) => (
                      <button
                        key={k}
                        type="button"
                        onClick={() => setExitAsset(k)}
                        className={`rounded-lg border py-2 text-xs font-bold ${
                          exitAsset === k
                            ? "border-[var(--ap-emerald)] bg-[var(--ap-emerald-bg)] text-[var(--ap-emerald)]"
                            : "border-[var(--ap-border)] text-[var(--ap-ink-muted)]"
                        }`}
                      >
                        {k === "lgns" ? "LGNS (Anubis)" : "AiLGNS"}
                      </button>
                    ))}
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold">
                      {isZh ? "计划卖出数量" : "Planned Exit Quantity"}
                    </label>
                    <input
                      type="number"
                      min={1}
                      value={exitQty}
                      onChange={(e) => setExitQty(e.target.value)}
                      className="w-full rounded-lg border border-[var(--ap-border-strong)] bg-[var(--ap-surface)] px-3 py-2 font-mono text-sm"
                    />
                  </div>
                  {exitAsset === "lgns" && (
                    <div>
                      <div className="mb-1 flex justify-between text-xs font-semibold">
                        <span>{isZh ? "DEX 动态卖出税假设" : "DEX Dynamic Sell Tax"}</span>
                        <span className="font-mono text-rose-600">{exitDexTax}%</span>
                      </div>
                      <input
                        type="range"
                        min={5}
                        max={50}
                        step={1}
                        value={exitDexTax}
                        onChange={(e) => setExitDexTax(Number(e.target.value))}
                        className="w-full accent-rose-600"
                      />
                    </div>
                  )}
                </div>

                <div className="space-y-4 lg:col-span-7">
                  <div className="grid gap-3 sm:grid-cols-3">
                    <div className="rounded-xl border border-rose-200 bg-rose-50/70 p-4">
                      <div className="text-[11px] font-semibold text-rose-700">
                        {isZh ? "DEX 扣税后实得" : "DEX Net Receive"}
                      </div>
                      <div className="mt-1 font-mono text-xl font-bold text-rose-700">
                        {fmtUsd(dexNetDai, 2)}
                      </div>
                    </div>
                    <div className="rounded-xl border border-[var(--ap-emerald-border)] bg-[var(--ap-emerald-bg)] p-4">
                      <div className="text-[11px] font-semibold text-[var(--ap-emerald)]">
                        {isZh ? "OTC 0% 挂单实得" : "OTC 0% Maker Net"}
                      </div>
                      <div className="mt-1 font-mono text-xl font-bold text-[var(--ap-emerald)]">
                        {fmtUsd(otcMakerDai, 2)}
                      </div>
                      <div className="mt-0.5 text-[11px] text-[var(--ap-ink-muted)]">
                        {isZh ? `吃单 1%: ${fmtUsd(otcTakerDai, 2)}` : `1% Taker: ${fmtUsd(otcTakerDai, 2)}`}
                      </div>
                    </div>
                    <div className="rounded-xl border border-[var(--ap-border)] bg-[var(--ap-surface-subtle)] p-4">
                      <div className="text-[11px] font-semibold text-[var(--ap-ink-muted)]">
                        {isZh ? "本笔可多留 DAI" : "Net DAI Saved"}
                      </div>
                      <div className="mt-1 font-mono text-xl font-bold text-[var(--ap-ink)]">
                        +{fmtUsd(savedExitDai, 2)}
                      </div>
                      <div className="mt-0.5 text-[11px] text-[var(--ap-ink-subtle)]">
                        {isZh ? `全网已省 ${fmtUsd(snap.otc_benchmark.saved_dai, 0)}` : `Total saved ${fmtUsd(snap.otc_benchmark.saved_dai, 0)}`}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* === POLYMORPHIC DECLARATIVE AI-GENERATED CALCULATORS === */}
        {product.kind === "custom_calc" && (
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-5">
              {(product.inputs || []).map((inp) => (
                <div key={inp.id}>
                  <div className="mb-1 flex justify-between text-xs font-semibold">
                    <span>{inp.label[lang] || inp.label.en}</span>
                    <span className="font-mono text-[var(--ap-emerald)]">
                      {fmtNum(dynInputs[inp.id] ?? inp.default)} {inp.unit || ""}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={inp.min}
                    max={inp.max}
                    step={inp.step}
                    value={dynInputs[inp.id] ?? inp.default}
                    onChange={(e) => setDynInputs((prev) => ({ ...prev, [inp.id]: Number(e.target.value) }))}
                    className="w-full accent-[var(--ap-emerald)]"
                  />
                </div>
              ))}
            </div>
            <div className="rounded-xl border border-[var(--ap-emerald-border)] bg-[var(--ap-emerald-bg)] p-5 lg:col-span-7">
              <div className="flex items-center gap-2 text-xs font-semibold text-[var(--ap-emerald)]">
                <Bot className="h-4 w-4" />
                {isZh ? "AI 实时推演结论" : "AI Live Model Output"}
              </div>
              <div className="mt-2 font-mono text-3xl font-bold text-[var(--ap-ink)]">
                {(() => {
                  const vals = Object.values(dynInputs);
                  const base = vals.reduce((a, b) => a + b, 0);
                  const mult = product.output_multiplier || 0.45;
                  return `${fmtUsd(base * mult, 2)}`;
                })()}
              </div>
              <p className="mt-2 text-xs text-[var(--ap-ink-muted)]">{loc.ctaNote}</p>
            </div>
          </div>
        )}

        {/* === SINGLE CONTEXTUAL CTA (Anti-Doorway Compliant: max 1 link per tool) === */}
        <div className="mt-7 flex flex-col items-start justify-between gap-4 rounded-xl border border-[var(--ap-emerald-border)] bg-[var(--ap-emerald-bg)]/70 p-4 sm:flex-row sm:items-center sm:px-5">
          <p className="max-w-2xl text-xs leading-relaxed text-[var(--ap-ink-muted)]">
            {loc.ctaNote}
          </p>
          <a
            href={
              product.kind === "perp_stress_otc" && stressTab === "otc"
                ? ailgnsUrl("otc")
                : normalizeAilgnsUrl(product.cta_url)
            }
            target="_blank"
            rel="nofollow sponsored noopener noreferrer"
            className="ap-btn-primary shrink-0 text-xs"
          >
            {loc.ctaLabel}
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
        </div>

        {/* === NON-CUSTODIAL DIRECT-TO-TREASURY PRO UNLOCK === */}
        <TreasuryProPanel
          lang={lang}
          slug={product.slug}
          proDai={product.pro_dai || 1}
          onExport={() =>
            exportJsonDownload(`anubispulse-${product.slug}-pro-report.json`, {
              site: "anubispulse.com",
              product: product.slug,
              exportedAtUtc: new Date().toISOString(),
              treasury: TREASURY_ADDRESS,
              summary: loc.summary,
              modelComparison: product.kind === "agent_burn" ? modelCosts : undefined,
              perpStress: product.kind === "perp_stress_otc" ? { symbol: perpSym, side: perpSide, leverage: perpLev, liqPrice, shocks, otcSavedDai: savedExitDai } : undefined,
              customInputs: product.kind === "custom_calc" ? dynInputs : undefined,
            })
          }
        />
      </div>
    </div>
  );
}
