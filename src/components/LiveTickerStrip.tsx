import { Activity, Clock, ShieldCheck } from "lucide-react";
import type { LiveSnapshot } from "@/lib/data";
import { UI, fmtNum, fmtUsd, type Lang } from "@/lib/i18n";

export function LiveTickerStrip({ lang, snap }: { lang: Lang; snap: LiveSnapshot }) {
  const t = UI[lang];
  const { anubis, otc_benchmark, macro_crypto } = snap;

  return (
    <div className="border-b border-[var(--ap-border)] bg-[var(--ap-surface)]">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 py-2.5 text-xs sm:px-6">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5">
          <span className="inline-flex items-center gap-1.5 font-medium text-[var(--ap-ink)]">
            <Activity className="h-3.5 w-3.5 text-[var(--ap-emerald)]" aria-hidden="true" />
            <span className="text-[var(--ap-ink-muted)]">{t.tickerBlock}:</span>
            <span className="font-mono-num font-semibold">#{fmtNum(anubis.block_number, 0)}</span>
          </span>

          <span className="inline-flex items-center gap-1.5">
            <span className="text-[var(--ap-ink-muted)]">AiLGNS</span>
            <span className="font-mono-num font-semibold text-[var(--ap-ink)]">
              {fmtUsd(anubis.ailgns_price_dai, 2)}
            </span>
          </span>

          <span className="inline-flex items-center gap-1.5">
            <span className="text-[var(--ap-ink-muted)]">LGNS</span>
            <span className="font-mono-num font-semibold text-[var(--ap-ink)]">
              ${anubis.lgns_price_dai.toFixed(4)}
            </span>
          </span>

          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="h-3.5 w-3.5 text-[var(--ap-emerald)]" aria-hidden="true" />
            <span className="text-[var(--ap-ink-muted)]">{t.tickerOtcSaved}:</span>
            <span className="font-mono-num font-semibold text-[var(--ap-emerald)]">
              {fmtUsd(otc_benchmark.saved_dai || 0, 0)}
            </span>
          </span>

          {macro_crypto?.BTC ? (
            <span className="hidden items-center gap-1.5 lg:inline-flex">
              <span className="text-[var(--ap-ink-muted)]">BTC</span>
              <span className="font-mono-num font-medium text-[var(--ap-ink)]">
                {fmtUsd(macro_crypto.BTC.price_usd, 0)}
              </span>
            </span>
          ) : null}
        </div>

        <span className="inline-flex items-center gap-1 text-[var(--ap-ink-subtle)] font-mono-num">
          <Clock className="h-3 w-3" aria-hidden="true" />
          {snap.updated_utc.replace("T", " ").replace("Z", " UTC")}
        </span>
      </div>
    </div>
  );
}
