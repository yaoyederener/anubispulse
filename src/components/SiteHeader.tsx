import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { LANGS, LANG_META, UI, ailgnsUrl, type Lang } from "@/lib/i18n";

interface SiteHeaderProps {
  lang: Lang;
  currentPath?: "home" | "market" | "products" | "tools" | "lab" | "intel";
  slug?: string;
  subSlug?: string;
}

export function SiteHeader({ lang, currentPath = "home", slug, subSlug }: SiteHeaderProps) {
  const t = UI[lang];
  const labLabel = lang === "zh" ? "AI 实验室" : lang === "ko" ? "AI 랩" : lang === "hi" ? "AI लैब" : "AI Lab";
  const marketLabel = lang === "zh" ? "行情榜" : lang === "ko" ? "시세" : lang === "hi" ? "मार्केट" : "Market";
  const productsLabel =
    lang === "zh" ? "10 大产品" : lang === "ko" ? "10대 제품" : lang === "hi" ? "10 प्रोडक्ट्स" : "Products";

  function langHref(target: Lang) {
    if (currentPath === "market" && slug) return `/${target}/market/${slug}/`;
    if (currentPath === "market") return `/${target}/market/`;
    if (currentPath === "products" && slug && subSlug) return `/${target}/products/${slug}/${subSlug}/`;
    if (currentPath === "products" && slug) return `/${target}/products/${slug}/`;
    if (currentPath === "products") return `/${target}/products/`;
    if (currentPath === "tools") return `/${target}/tools/`;
    if (currentPath === "lab" && slug) return `/${target}/lab/${slug}/`;
    if (currentPath === "lab") return `/${target}/lab/`;
    if (currentPath === "intel" && slug) return `/${target}/intel/${slug}/`;
    if (currentPath === "intel") return `/${target}/intel/`;
    return `/${target}/`;
  }

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--ap-border)] bg-[var(--ap-bg)]/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-6">
          <Link
            href={`/${lang}/`}
            className="flex items-center gap-2.5 text-[var(--ap-ink)] no-underline"
          >
            <svg
              width="26"
              height="26"
              viewBox="0 0 28 28"
              fill="none"
              aria-hidden="true"
              className="shrink-0"
            >
              <rect width="28" height="28" rx="7" fill="#0F172A" />
              <path
                d="M5.5 14.5H9.5L12 8.5L15.2 19.5L18 12.5L19.8 14.5H22.5"
                stroke="#34D399"
                strokeWidth="2.1"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span className="font-display text-lg font-bold tracking-tight">AnubisPulse</span>
          </Link>

          <nav aria-label="Primary" className="hidden items-center gap-1 sm:flex">
            <Link
              href={`/${lang}/`}
              className={`rounded-lg px-3 py-2 text-sm font-medium no-underline transition-colors ${
                currentPath === "home"
                  ? "bg-[var(--ap-surface)] text-[var(--ap-ink)] border border-[var(--ap-border)]"
                  : "text-[var(--ap-ink-muted)] hover:text-[var(--ap-ink)]"
              }`}
            >
              {t.navHome}
            </Link>
            <Link
              href={`/${lang}/market/`}
              className={`rounded-lg px-2.5 py-2 text-xs font-medium no-underline transition-colors lg:px-3 lg:text-sm ${
                currentPath === "market"
                  ? "bg-[var(--ap-emerald-bg)] text-[var(--ap-emerald)] border border-[var(--ap-emerald-border)]"
                  : "text-[var(--ap-ink-muted)] hover:text-[var(--ap-emerald)]"
              }`}
            >
              {marketLabel}
            </Link>
            <Link
              href={`/${lang}/products/`}
              className={`rounded-lg px-2.5 py-2 text-xs font-semibold no-underline transition-colors lg:px-3 lg:text-sm ${
                currentPath === "products"
                  ? "bg-[var(--ap-emerald-bg)] text-[var(--ap-emerald)] border border-[var(--ap-emerald-border)]"
                  : "text-[var(--ap-ink)] hover:text-[var(--ap-emerald)]"
              }`}
            >
              {productsLabel}
            </Link>
            <Link
              href={`/${lang}/tools/`}
              className={`rounded-lg px-3 py-2 text-sm font-medium no-underline transition-colors ${
                currentPath === "tools"
                  ? "bg-[var(--ap-surface)] text-[var(--ap-ink)] border border-[var(--ap-border)]"
                  : "text-[var(--ap-ink-muted)] hover:text-[var(--ap-ink)]"
              }`}
            >
              {t.navTools}
            </Link>
            <Link
              href={`/${lang}/lab/`}
              className={`rounded-lg px-3 py-2 text-sm font-medium no-underline transition-colors ${
                currentPath === "lab"
                  ? "bg-[var(--ap-emerald-bg)] text-[var(--ap-emerald)] border border-[var(--ap-emerald-border)]"
                  : "text-[var(--ap-ink-muted)] hover:text-[var(--ap-emerald)]"
              }`}
            >
              {labLabel}
            </Link>
            <Link
              href={`/${lang}/intel/`}
              className={`rounded-lg px-3 py-2 text-sm font-medium no-underline transition-colors ${
                currentPath === "intel"
                  ? "bg-[var(--ap-surface)] text-[var(--ap-ink)] border border-[var(--ap-border)]"
                  : "text-[var(--ap-ink-muted)] hover:text-[var(--ap-ink)]"
              }`}
            >
              {t.navIntel}
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-2">
          <div
            role="navigation"
            aria-label="Language"
            className="flex items-center rounded-lg border border-[var(--ap-border)] bg-[var(--ap-surface)] p-0.5"
          >
            {LANGS.map((l) => (
              <Link
                key={l}
                href={langHref(l)}
                hrefLang={LANG_META[l].hreflang}
                className={`flex min-h-[34px] items-center rounded-md px-2.5 text-xs font-semibold no-underline transition-colors ${
                  l === lang
                    ? "bg-[var(--ap-ink)] text-white"
                    : "text-[var(--ap-ink-muted)] hover:text-[var(--ap-ink)]"
                }`}
              >
                {LANG_META[l].shortLabel}
              </Link>
            ))}
          </div>

          <a
            href={ailgnsUrl("otc")}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden min-h-[38px] items-center gap-1 rounded-lg border border-[var(--ap-emerald-border)] bg-[var(--ap-emerald-bg)] px-3 text-xs font-semibold text-[var(--ap-emerald)] no-underline transition-colors hover:bg-emerald-100 md:inline-flex"
          >
            {t.navOpenOtc}
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>
      </div>

      {/* Mobile compact nav row */}
      <nav
        aria-label="Mobile navigation"
        className="flex items-center gap-1 overflow-x-auto border-t border-[var(--ap-border)] px-3 py-1.5 sm:hidden"
      >
        <Link
          href={`/${lang}/`}
          className={`flex min-h-[38px] shrink-0 items-center justify-center whitespace-nowrap rounded-lg px-2.5 text-xs font-semibold no-underline ${
            currentPath === "home"
              ? "bg-[var(--ap-surface)] text-[var(--ap-ink)] border border-[var(--ap-border)]"
              : "text-[var(--ap-ink-muted)]"
          }`}
        >
          {t.navHome}
        </Link>
        <Link
          href={`/${lang}/products/`}
          className={`flex min-h-[38px] shrink-0 items-center justify-center whitespace-nowrap rounded-lg px-2.5 text-xs font-semibold no-underline ${
            currentPath === "products"
              ? "bg-[var(--ap-emerald-bg)] text-[var(--ap-emerald)] border border-[var(--ap-emerald-border)]"
              : "text-[var(--ap-ink)]"
          }`}
        >
          {productsLabel}
        </Link>
        <Link
          href={`/${lang}/market/`}
          className={`flex min-h-[38px] shrink-0 items-center justify-center whitespace-nowrap rounded-lg px-2.5 text-xs font-semibold no-underline ${
            currentPath === "market"
              ? "bg-[var(--ap-emerald-bg)] text-[var(--ap-emerald)] border border-[var(--ap-emerald-border)]"
              : "text-[var(--ap-ink-muted)]"
          }`}
        >
          {marketLabel}
        </Link>
        <Link
          href={`/${lang}/tools/`}
          className={`flex min-h-[38px] shrink-0 items-center justify-center whitespace-nowrap rounded-lg px-2.5 text-xs font-semibold no-underline ${
            currentPath === "tools"
              ? "bg-[var(--ap-surface)] text-[var(--ap-ink)] border border-[var(--ap-border)]"
              : "text-[var(--ap-ink-muted)]"
          }`}
        >
          {t.navTools}
        </Link>
        <Link
          href={`/${lang}/lab/`}
          className={`flex min-h-[38px] shrink-0 items-center justify-center whitespace-nowrap rounded-lg px-2.5 text-xs font-semibold no-underline ${
            currentPath === "lab"
              ? "bg-[var(--ap-emerald-bg)] text-[var(--ap-emerald)] border border-[var(--ap-emerald-border)]"
              : "text-[var(--ap-ink-muted)]"
          }`}
        >
          {labLabel}
        </Link>
        <Link
          href={`/${lang}/intel/`}
          className={`flex min-h-[38px] shrink-0 items-center justify-center whitespace-nowrap rounded-lg px-2.5 text-xs font-semibold no-underline ${
            currentPath === "intel"
              ? "bg-[var(--ap-surface)] text-[var(--ap-ink)] border border-[var(--ap-border)]"
              : "text-[var(--ap-ink-muted)]"
          }`}
        >
          {t.navIntel}
        </Link>
      </nav>
    </header>
  );
}
