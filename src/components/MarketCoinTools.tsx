"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { SITE_ORIGIN, type Lang } from "@/lib/i18n";
import { FIAT_CURRENCY_META, fmtMarketPrice, type FiatCode, type MarketCoin } from "@/lib/market";

export function MarketCoinTools({ lang, coin }: { lang: Lang; coin: MarketCoin }) {
  const isZh = lang === "zh";
  const [qty, setQty] = useState<string>("1");
  const [fiat, setFiat] = useState<FiatCode>(isZh ? "CNY" : lang === "ko" ? "KRW" : lang === "hi" ? "INR" : "USD");
  const [copied, setCopied] = useState<string>("");

  const qNum = Math.max(0, Number(qty) || 0);
  const fMeta = FIAT_CURRENCY_META[fiat];
  const converted = qNum * coin.priceUsd * fMeta.rate;

  const embedSnippet = `<a href="${SITE_ORIGIN}/${lang}/market/${coin.slug}/" target="_blank" rel="noopener">${coin.name} (${coin.symbol}) Live Price: ${fmtMarketPrice(coin.priceUsd)} — Verified on AnubisPulse Market</a>`;

  function doCopy(key: string, text: string) {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopied(key);
    setTimeout(() => setCopied(""), 1800);
  }

  return (
    <div className="grid gap-5 md:grid-cols-2">
      {/* Mini Converter */}
      <div className="ap-card p-5">
        <h3 className="text-sm font-bold text-[var(--ap-ink)]">
          {isZh ? `${coin.symbol} 快捷换算器` : `${coin.symbol} Quick Converter`}
        </h3>
        <div className="mt-3 flex gap-2">
          <input
            type="number"
            min="0"
            step="any"
            value={qty}
            onChange={(e) => setQty(e.target.value)}
            aria-label="Quantity"
            className="font-mono-num w-full rounded-lg border border-[var(--ap-border-strong)] bg-[var(--ap-bg)] px-3 py-2 text-sm font-semibold text-[var(--ap-ink)]"
          />
          <select
            value={fiat}
            onChange={(e) => setFiat(e.target.value as FiatCode)}
            aria-label="Fiat currency"
            className="rounded-lg border border-[var(--ap-border-strong)] bg-[var(--ap-bg)] px-3 py-2 text-sm font-semibold text-[var(--ap-ink)]"
          >
            {(Object.keys(FIAT_CURRENCY_META) as FiatCode[]).map((code) => (
              <option key={code} value={code}>
                {code}
              </option>
            ))}
          </select>
        </div>
        <div className="font-mono-num mt-3 rounded-lg bg-[var(--ap-emerald-bg)] px-3.5 py-2.5 text-lg font-bold text-[var(--ap-emerald)]">
          {qNum} {coin.symbol} ≈ {fMeta.symbol}
          {converted.toLocaleString("en-US", {
            minimumFractionDigits: 2,
            maximumFractionDigits: converted < 1 ? 4 : 2,
          })}{" "}
          {fiat}
        </div>
      </div>

      {/* SEO Backlink Citation / Embed Snippet */}
      <div className="ap-card p-5">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-[var(--ap-ink)]">
            {isZh ? "引用挂件代码 (SEO 外链回指)" : "Verified Price Citation Snippet"}
          </h3>
          <button
            type="button"
            onClick={() => doCopy("embed", embedSnippet)}
            className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-[var(--ap-border-strong)] bg-[var(--ap-bg)] px-2.5 py-1 text-xs font-semibold text-[var(--ap-ink)] hover:border-[var(--ap-ink)]"
          >
            {copied === "embed" ? <Check className="h-3.5 w-3.5 text-[var(--ap-emerald)]" /> : <Copy className="h-3.5 w-3.5" />}
            {copied === "embed" ? (isZh ? "已复制" : "Copied") : isZh ? "复制代码" : "Copy"}
          </button>
        </div>
        <pre className="font-mono-num mt-3 overflow-x-auto rounded-lg border border-[var(--ap-border)] bg-[var(--ap-surface-subtle)] p-3 text-xs text-[var(--ap-ink-muted)]">
          {embedSnippet}
        </pre>
        {coin.contractAddress ? (
          <div className="mt-2.5 flex items-center justify-between gap-2 text-xs text-[var(--ap-ink-subtle)]">
            <span className="font-mono-num truncate">Contract: {coin.contractAddress}</span>
            <button
              type="button"
              onClick={() => doCopy("addr", coin.contractAddress || "")}
              className="shrink-0 cursor-pointer font-semibold text-[var(--ap-emerald)] hover:underline"
            >
              {copied === "addr" ? (isZh ? "已复制地址" : "Copied") : isZh ? "复制合约" : "Copy"}
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );
}
