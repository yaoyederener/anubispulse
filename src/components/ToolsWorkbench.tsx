"use client";

import { useState } from "react";
import {
  ArrowUpRight,
  Calculator,
  Check,
  CheckCircle2,
  Copy,
  Layers,
  Network,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import type { LiveSnapshot } from "@/lib/data";
import {
  AILGNS_ORIGIN,
  UI,
  VERIFIED_CONTRACTS,
  VERIFIED_DOMAINS,
  fmtNum,
  fmtUsd,
  type Lang,
} from "@/lib/i18n";

type ToolTab = "tax" | "verify" | "lp" | "rpc";

export function ToolsWorkbench({
  lang,
  snap,
  compact = false,
}: {
  lang: Lang;
  snap: LiveSnapshot;
  compact?: boolean;
}) {
  const t = UI[lang];
  const [active, setActive] = useState<ToolTab>("tax");

  // Tool 1: LGNS / AiLGNS Sell-Tax vs OTC Savings
  const [sellAsset, setSellAsset] = useState<"lgns" | "ailgns">("lgns");
  const [sellQty, setSellQty] = useState<string>("50000");
  const [dexTaxPct, setDexTaxPct] = useState<number>(48);

  // Tool 2: Contract & Domain Verifier
  const [query, setQuery] = useState<string>("");

  // Tool 3: LP Yield & 442 Carpool Simulator
  const [lpPool, setLpPool] = useState<"lgns" | "glgns">("lgns");
  const [lpPrincipalUsd, setLpPrincipalUsd] = useState<string>("5000");
  const [lpDays, setLpDays] = useState<number>(90);

  // Tool 4: Copy feedback
  const [copiedKey, setCopiedKey] = useState<string>("");

  function copyVal(key: string, val: string) {
    navigator.clipboard?.writeText(val).catch(() => {});
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(""), 1800);
  }

  // Tool 1 math
  const qtyNum = Math.max(0, Number(sellQty) || 0);
  const spotPx = sellAsset === "lgns" ? snap.anubis.lgns_price_dai : snap.anubis.ailgns_price_dai;
  const grossDai = qtyNum * spotPx;
  const effDexFee = sellAsset === "lgns" ? (dexTaxPct + 0.3) / 100 : 0.003;
  const dexNetDai = grossDai * (1 - effDexFee);
  const otcMakerDai = grossDai;
  const otcTakerDai = grossDai * 0.99;
  const otcSavingsDai = Math.max(0, otcMakerDai - dexNetDai);

  // Tool 2 lookup
  const cleanQ = query.trim().toLowerCase();
  const isAddr = /^0x[0-9a-f]{40}$/.test(cleanQ);
  const matchedContract = cleanQ
    ? VERIFIED_CONTRACTS.find(
        (c) => c.address.toLowerCase() === cleanQ || c.name.toLowerCase().includes(cleanQ)
      )
    : undefined;
  const cleanedHost = cleanQ.replace(/^https?:\/\//, "").split("/")[0].split("#")[0];
  const matchedDomain = cleanedHost
    ? VERIFIED_DOMAINS.find((d) => cleanedHost === d.host || cleanedHost.endsWith("." + d.host))
    : undefined;

  // Tool 3 math
  const principal = Math.max(0, Number(lpPrincipalUsd) || 0);
  const poolData = snap.anubis.pools[lpPool];
  const selfGrossYield = principal * (poolData.gross_apr_pct / 100) * (lpDays / 365);
  const carpoolNetYield = principal * (poolData.carpool_442_est_apr_pct / 100) * (lpDays / 365);

  const tabs: { id: ToolTab; label: string; icon: typeof Calculator }[] = [
    { id: "tax", label: t.t1Name, icon: Calculator },
    { id: "verify", label: t.t2Name, icon: ShieldCheck },
    { id: "lp", label: t.t3Name, icon: Layers },
    { id: "rpc", label: t.t4Name, icon: Network },
  ];

  const rpcRows = [
    { key: "name", label: "Network Name", val: "Anubis Chain" },
    { key: "chainid", label: "Chain ID", val: "6714 (0x1a3a)" },
    { key: "rpc1", label: "Primary RPC", val: "https://rpc.anubispace.org" },
    { key: "rpc2", label: "High-Availability Backup RPC", val: "https://rpc.ailgns.dev" },
    { key: "dai", label: "Transferable ERC-20 DAI", val: "0x83fd06f0846d9d90b3016bf670efe2e0b11cde14" },
    { key: "explorer", label: "Block Explorer", val: "https://ailgns.dev/#/scan" },
  ];

  return (
    <div className="ap-card overflow-hidden">
      {/* Tab strip */}
      <div
        role="tablist"
        aria-label="Free Web3 tools"
        className="grid grid-cols-1 border-b border-[var(--ap-border)] bg-[var(--ap-surface-subtle)] sm:grid-cols-2 lg:grid-cols-4"
      >
        {tabs.map((item) => {
          const Icon = item.icon;
          const isOn = active === item.id;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={isOn}
              onClick={() => setActive(item.id)}
              className={`flex min-h-[52px] cursor-pointer items-center gap-2.5 border-b border-[var(--ap-border)] px-4 py-3 text-left text-xs font-semibold transition-colors sm:border-r lg:border-b-0 ${
                isOn
                  ? "bg-[var(--ap-surface)] text-[var(--ap-ink)]"
                  : "text-[var(--ap-ink-muted)] hover:text-[var(--ap-ink)]"
              }`}
            >
              <Icon
                className={`h-4 w-4 shrink-0 ${
                  isOn ? "text-[var(--ap-emerald)]" : "text-[var(--ap-ink-subtle)]"
                }`}
                aria-hidden="true"
              />
              <span className="leading-snug">{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tool Body */}
      <div className={compact ? "p-5 sm:p-6" : "p-5 sm:p-8"}>
        {active === "tax" && (
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-5">
              <p className="text-sm text-[var(--ap-ink-muted)]">{t.t1Desc}</p>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[var(--ap-ink)]">
                  {t.tokenLabel}
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {(["lgns", "ailgns"] as const).map((k) => (
                    <button
                      key={k}
                      type="button"
                      onClick={() => {
                        setSellAsset(k);
                        setSellQty(k === "lgns" ? "50000" : "5");
                      }}
                      className={`min-h-[44px] cursor-pointer rounded-lg border px-3 text-sm font-semibold transition-colors ${
                        sellAsset === k
                          ? "border-[var(--ap-ink)] bg-[var(--ap-ink)] text-white"
                          : "border-[var(--ap-border-strong)] bg-[var(--ap-surface)] text-[var(--ap-ink)]"
                      }`}
                    >
                      {k === "lgns"
                        ? `LGNS ($${snap.anubis.lgns_price_dai.toFixed(4)})`
                        : `AiLGNS (${fmtUsd(snap.anubis.ailgns_price_dai, 2)})`}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label
                  htmlFor="ap-sell-qty"
                  className="mb-1.5 block text-xs font-semibold text-[var(--ap-ink)]"
                >
                  {t.amountLabel} ({sellAsset.toUpperCase()})
                </label>
                <input
                  id="ap-sell-qty"
                  type="number"
                  min="0"
                  step="any"
                  value={sellQty}
                  onChange={(e) => setSellQty(e.target.value)}
                  className="font-mono-num min-h-[44px] w-full rounded-lg border border-[var(--ap-border-strong)] bg-[var(--ap-surface)] px-3.5 text-base text-[var(--ap-ink)]"
                />
              </div>

              {sellAsset === "lgns" && (
                <div>
                  <div className="mb-1 flex items-center justify-between text-xs font-semibold">
                    <label htmlFor="ap-tax-range">{t.taxLabel}</label>
                    <span className="font-mono-num text-[var(--ap-amber)]">{dexTaxPct}% + 0.3% LP</span>
                  </div>
                  <input
                    id="ap-tax-range"
                    type="range"
                    min={40}
                    max={55}
                    value={dexTaxPct}
                    onChange={(e) => setDexTaxPct(Number(e.target.value))}
                    className="w-full accent-[#0f172a]"
                  />
                </div>
              )}
            </div>

            <div className="space-y-3 lg:col-span-7">
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-[var(--ap-amber-border)] bg-[var(--ap-amber-bg)] p-4">
                  <div className="text-xs font-medium text-[var(--ap-amber)]">{t.dexNetLabel}</div>
                  <div className="font-mono-num mt-1 text-2xl font-bold text-[var(--ap-ink)]">
                    {fmtUsd(dexNetDai, 2)}
                  </div>
                  <div className="mt-1 text-xs text-[var(--ap-ink-muted)]">
                    Gross {fmtUsd(grossDai, 2)} − {(effDexFee * 100).toFixed(1)}%
                  </div>
                </div>

                <div className="rounded-xl border border-[var(--ap-emerald-border)] bg-[var(--ap-emerald-bg)] p-4">
                  <div className="text-xs font-medium text-[var(--ap-emerald)]">{t.otcMakerNetLabel}</div>
                  <div className="font-mono-num mt-1 text-2xl font-bold text-[var(--ap-emerald)]">
                    {fmtUsd(otcMakerDai, 2)}
                  </div>
                  <div className="mt-1 text-xs text-[var(--ap-ink-muted)]">
                    {t.otcTakerNetLabel}: <strong className="font-mono-num">{fmtUsd(otcTakerDai, 2)}</strong>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[var(--ap-border)] bg-[var(--ap-surface-subtle)] p-4">
                <div>
                  <div className="text-xs font-medium text-[var(--ap-ink-muted)]">{t.savingsLabel}</div>
                  <div className="font-mono-num text-2xl font-bold text-[var(--ap-emerald)]">
                    +{fmtUsd(otcSavingsDai, 2)} DAI
                  </div>
                </div>
                <a
                  href={`${AILGNS_ORIGIN}/#/otc/${sellAsset === "lgns" ? "lgns" : ""}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ap-btn-primary"
                >
                  {t.openOtc}
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        )}

        {active === "verify" && (
          <div className="space-y-5">
            <p className="text-sm text-[var(--ap-ink-muted)]">{t.t2Desc}</p>
            <div className="flex flex-col gap-2 sm:flex-row">
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t.verifyPlaceholder}
                aria-label={t.t2Name}
                className="font-mono-num min-h-[46px] flex-1 rounded-lg border border-[var(--ap-border-strong)] bg-[var(--ap-surface)] px-3.5 text-sm text-[var(--ap-ink)]"
              />
              {isAddr && (
                <a
                  href={`${AILGNS_ORIGIN}/#/scan/${cleanQ}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ap-btn-secondary shrink-0"
                >
                  {t.inspectOnScan}
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>
              )}
            </div>

            {cleanQ && (matchedContract || matchedDomain) ? (
              <div className="rounded-xl border border-[var(--ap-emerald-border)] bg-[var(--ap-emerald-bg)] p-4">
                <div className="flex items-center gap-2 text-sm font-bold text-[var(--ap-emerald)]">
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  {t.verifyVerified}
                </div>
                {matchedContract && (
                  <div className="mt-2 space-y-1 text-sm">
                    <div className="font-semibold text-[var(--ap-ink)]">
                      {matchedContract.name} · {matchedContract.network}
                    </div>
                    <div className="font-mono-num break-all text-xs text-[var(--ap-ink-muted)]">
                      {matchedContract.address}
                    </div>
                    <p className="text-xs text-[var(--ap-ink-muted)]">{matchedContract.note[lang]}</p>
                  </div>
                )}
                {matchedDomain && (
                  <div className="mt-2 text-sm">
                    <div className="font-mono-num font-semibold text-[var(--ap-ink)]">
                      https://{matchedDomain.host}/
                    </div>
                    <p className="text-xs text-[var(--ap-ink-muted)]">{matchedDomain.role}</p>
                  </div>
                )}
              </div>
            ) : cleanQ ? (
              <div className="rounded-xl border border-[var(--ap-amber-border)] bg-[var(--ap-amber-bg)] p-4">
                <div className="flex items-center gap-2 text-sm font-bold text-[var(--ap-amber)]">
                  <ShieldAlert className="h-4 w-4" aria-hidden="true" />
                  {t.verifyUnknown}
                </div>
                <p className="mt-1 text-xs text-[var(--ap-ink-muted)]">{t.verifyWarning}</p>
              </div>
            ) : null}

            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-[var(--ap-border)] text-[var(--ap-ink-subtle)]">
                    <th className="py-2 pr-3 font-semibold">Contract</th>
                    <th className="py-2 pr-3 font-semibold">Network</th>
                    <th className="py-2 pr-3 font-semibold">Address</th>
                    <th className="py-2 text-right font-semibold">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--ap-border)]">
                  {VERIFIED_CONTRACTS.map((c) => (
                    <tr key={c.address}>
                      <td className="py-2.5 pr-3 font-semibold text-[var(--ap-ink)]">{c.name}</td>
                      <td className="py-2.5 pr-3 text-[var(--ap-ink-muted)]">{c.network}</td>
                      <td className="font-mono-num py-2.5 pr-3 text-[var(--ap-ink-muted)]">
                        {c.address.slice(0, 10)}…{c.address.slice(-6)}
                      </td>
                      <td className="py-2.5 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => copyVal(c.address, c.address)}
                          className="mr-2 inline-flex cursor-pointer items-center gap-1 rounded-md border border-[var(--ap-border)] px-2 py-1 text-xs font-medium text-[var(--ap-ink)] hover:bg-[var(--ap-surface-subtle)]"
                        >
                          {copiedKey === c.address ? (
                            <Check className="h-3 w-3 text-[var(--ap-emerald)]" />
                          ) : (
                            <Copy className="h-3 w-3" />
                          )}
                          {copiedKey === c.address ? t.copied : t.copy}
                        </button>
                        <a
                          href={`${AILGNS_ORIGIN}/#/scan/${c.address}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-0.5 font-medium text-[var(--ap-emerald)] no-underline hover:underline"
                        >
                          Scan
                          <ArrowUpRight className="h-3 w-3" />
                        </a>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {active === "lp" && (
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-5">
              <p className="text-sm text-[var(--ap-ink-muted)]">{t.t3Desc}</p>

              <div className="grid grid-cols-2 gap-2">
                {(["lgns", "glgns"] as const).map((pid) => (
                  <button
                    key={pid}
                    type="button"
                    onClick={() => setLpPool(pid)}
                    className={`min-h-[44px] cursor-pointer rounded-lg border px-3 text-xs font-semibold ${
                      lpPool === pid
                        ? "border-[var(--ap-ink)] bg-[var(--ap-ink)] text-white"
                        : "border-[var(--ap-border-strong)] bg-[var(--ap-surface)] text-[var(--ap-ink)]"
                    }`}
                  >
                    AiLGNS / {pid === "lgns" ? "LGNS" : "gLGNS"} (
                    {snap.anubis.pools[pid].gross_apr_pct}%)
                  </button>
                ))}
              </div>

              <div>
                <label
                  htmlFor="ap-lp-usd"
                  className="mb-1.5 block text-xs font-semibold text-[var(--ap-ink)]"
                >
                  Principal Value (DAI)
                </label>
                <input
                  id="ap-lp-usd"
                  type="number"
                  min="0"
                  step="100"
                  value={lpPrincipalUsd}
                  onChange={(e) => setLpPrincipalUsd(e.target.value)}
                  className="font-mono-num min-h-[44px] w-full rounded-lg border border-[var(--ap-border-strong)] bg-[var(--ap-surface)] px-3.5 text-base text-[var(--ap-ink)]"
                />
              </div>

              <div>
                <div className="mb-1.5 text-xs font-semibold text-[var(--ap-ink)]">
                  {t.horizonLabel}
                </div>
                <div className="grid grid-cols-4 gap-2">
                  {[30, 90, 180, 365].map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => setLpDays(d)}
                      className={`min-h-[40px] cursor-pointer rounded-lg border text-xs font-semibold ${
                        lpDays === d
                          ? "border-[var(--ap-emerald)] bg-[var(--ap-emerald-bg)] text-[var(--ap-emerald)]"
                          : "border-[var(--ap-border)] bg-[var(--ap-surface)] text-[var(--ap-ink-muted)]"
                      }`}
                    >
                      {d} {t.daysUnit}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="space-y-3 lg:col-span-7">
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-[var(--ap-border)] bg-[var(--ap-surface-subtle)] p-4">
                  <div className="text-xs font-medium text-[var(--ap-ink-muted)]">
                    {t.selfYieldLabel}
                  </div>
                  <div className="font-mono-num mt-1 text-2xl font-bold text-[var(--ap-ink)]">
                    +{fmtUsd(selfGrossYield, 2)}
                  </div>
                  <div className="mt-1 text-xs text-[var(--ap-ink-subtle)]">
                    Gauge APR {poolData.gross_apr_pct}% · 0% platform split
                  </div>
                </div>

                <div className="rounded-xl border border-[var(--ap-emerald-border)] bg-[var(--ap-emerald-bg)] p-4">
                  <div className="text-xs font-medium text-[var(--ap-emerald)]">
                    {t.carpoolYieldLabel}
                  </div>
                  <div className="font-mono-num mt-1 text-2xl font-bold text-[var(--ap-emerald)]">
                    +{fmtUsd(carpoolNetYield, 2)}
                  </div>
                  <div className="mt-1 text-xs text-[var(--ap-ink-muted)]">
                    Est. {poolData.carpool_442_est_apr_pct}% APR · ≈{" "}
                    {fmtNum(carpoolNetYield / Math.max(1, snap.anubis.ailgns_price_dai), 4)} AiLGNS
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--ap-border)] p-4">
                <p className="max-w-md text-xs text-[var(--ap-ink-muted)]">{t.estDisclaimer}</p>
                <div className="flex flex-wrap gap-2">
                  <a
                    href={`${AILGNS_ORIGIN}/#/lpmatch`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="ap-btn-primary"
                  >
                    {t.openCarpool}
                    <ArrowUpRight className="h-4 w-4" />
                  </a>
                  <a
                    href={`${AILGNS_ORIGIN}/#/earn`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="ap-btn-secondary"
                  >
                    #/earn
                    <ArrowUpRight className="h-4 w-4" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        )}

        {active === "rpc" && (
          <div className="space-y-4">
            <p className="text-sm text-[var(--ap-ink-muted)]">{t.t4Desc}</p>
            <div className="grid gap-2.5 sm:grid-cols-2">
              {rpcRows.map((r) => (
                <div
                  key={r.key}
                  className="flex items-center justify-between gap-3 rounded-xl border border-[var(--ap-border)] bg-[var(--ap-surface-subtle)] px-4 py-3"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-medium text-[var(--ap-ink-subtle)]">{r.label}</div>
                    <div className="font-mono-num truncate text-xs font-semibold text-[var(--ap-ink)]">
                      {r.val}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => copyVal(r.key, r.val)}
                    className="inline-flex min-h-[36px] shrink-0 cursor-pointer items-center gap-1 rounded-lg border border-[var(--ap-border-strong)] bg-[var(--ap-surface)] px-3 text-xs font-semibold text-[var(--ap-ink)] hover:bg-slate-50"
                  >
                    {copiedKey === r.key ? (
                      <Check className="h-3.5 w-3.5 text-[var(--ap-emerald)]" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                    {copiedKey === r.key ? t.copied : t.copy}
                  </button>
                </div>
              ))}
            </div>
            <div className="flex flex-wrap gap-2 pt-1">
              <a
                href={`${AILGNS_ORIGIN}/#/rpc`}
                target="_blank"
                rel="noopener noreferrer"
                className="ap-btn-primary"
              >
                Live RPC Speed Test (#/rpc)
                <ArrowUpRight className="h-4 w-4" />
              </a>
              <a
                href={`${AILGNS_ORIGIN}/#/usdt`}
                target="_blank"
                rel="noopener noreferrer"
                className="ap-btn-secondary"
              >
                0-Fee USDT Bridge (#/usdt)
                <ArrowUpRight className="h-4 w-4" />
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
