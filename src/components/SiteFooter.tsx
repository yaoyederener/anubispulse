import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { UI, ailgnsUrl, type Lang } from "@/lib/i18n";

export function SiteFooter({ lang }: { lang: Lang }) {
  const t = UI[lang];

  return (
    <footer className="mt-auto border-t border-[var(--ap-border)] bg-[var(--ap-surface)]">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-12">
        <div className="md:col-span-5">
          <div className="flex items-center gap-2">
            <svg width="22" height="22" viewBox="0 0 28 28" fill="none" aria-hidden="true">
              <rect width="28" height="28" rx="6" fill="#0F172A" />
              <path
                d="M5.5 14.5H9.5L12 8.5L15.2 19.5L18 12.5L19.8 14.5H22.5"
                stroke="#34D399"
                strokeWidth="2.1"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span className="font-display text-base font-bold">AnubisPulse</span>
          </div>
          <p className="mt-3 max-w-md text-xs leading-relaxed text-[var(--ap-ink-muted)]">
            {t.footerDisclosure}
          </p>
          <p className="mt-3 text-xs text-[var(--ap-ink-subtle)]">
            © {new Date().getUTCFullYear()} AnubisPulse · Independent Chain ID 6714 Research Desk
          </p>
        </div>

        <div className="md:col-span-3">
          <h3 className="text-xs font-semibold text-[var(--ap-ink)]">{t.footerAiFeeds}</h3>
          <ul className="mt-3 space-y-2 text-xs">
            {[
              ["/llms.txt", "llms.txt (AI Index)"],
              ["/llms-full.txt", "llms-full.txt (Full Corpus)"],
              ["/ai-index.json", "ai-index.json"],
              ["/aeo-answers.json", "aeo-answers.json"],
              ["/schema-graph.jsonld", "schema-graph.jsonld"],
              ["/sitemap.xml", "sitemap.xml"],
              ["/feed.xml", "Atom feed.xml"],
            ].map(([href, label]) => (
              <li key={href}>
                <a
                  href={href}
                  className="text-[var(--ap-ink-muted)] no-underline hover:text-[var(--ap-ink)] hover:underline"
                >
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className="md:col-span-4">
          <h3 className="text-xs font-semibold text-[var(--ap-ink)]">{t.footerCompanion}</h3>
          <ul className="mt-3 space-y-2 text-xs">
            <li>
              <Link
                href={`/${lang}/products/`}
                className="font-semibold text-[var(--ap-emerald)] no-underline hover:underline"
              >
                {lang === "zh"
                  ? "10 大加密行情与链上数据产品总览"
                  : lang === "ko"
                  ? "10대 크립토 데이터 제품 허브"
                  : lang === "hi"
                  ? "10 लाइव क्रिप्टो डेटा प्रोडक्ट्स"
                  : "10 Crypto Analytics Products Hub"}
              </Link>
            </li>
            {[
              [ailgnsUrl("otc"), "AiLGNS OTC Escrow (0% Maker / 1% Taker)"],
              [ailgnsUrl("lpmatch"), "AiLGNS LP Carpool (442 Split)"],
              [ailgnsUrl("scan"), "Anubis On-Chain Explorer (#/scan)"],
              [ailgnsUrl("stocks/coins"), "6-Chain Multi-Swap & Tokenized Stocks"],
              [ailgnsUrl("perp"), "0-KYC Hyperliquid Perpetuals"],
              [ailgnsUrl("usdt"), "Polygon / BSC → Anubis USDT Bridge"],
              [ailgnsUrl("rpc"), "Anubis Backup RPC Latency Monitor"],
            ].map(([href, label]) => (
              <li key={href}>
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[var(--ap-ink-muted)] no-underline hover:text-[var(--ap-emerald)]"
                >
                  {label}
                  <ArrowUpRight className="h-3 w-3 shrink-0" aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex flex-wrap gap-3 text-xs">
            <Link href="/zh/" className="text-[var(--ap-ink-subtle)] hover:text-[var(--ap-ink)]">
              中文
            </Link>
            <Link href="/en/" className="text-[var(--ap-ink-subtle)] hover:text-[var(--ap-ink)]">
              English
            </Link>
            <Link href="/ko/" className="text-[var(--ap-ink-subtle)] hover:text-[var(--ap-ink)]">
              한국어
            </Link>
            <Link href="/hi/" className="text-[var(--ap-ink-subtle)] hover:text-[var(--ap-ink)]">
              हिन्दी
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
