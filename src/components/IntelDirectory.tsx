"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Article } from "@/lib/data";
import { UI, type Lang } from "@/lib/i18n";

export function IntelDirectory({ lang, articles }: { lang: Lang; articles: Article[] }) {
  const t = UI[lang];
  const [cat, setCat] = useState<string>("all");

  const cats = [
    ["all", t.catAll],
    ["otc", t.catOtc],
    ["liquidity", t.catLiquidity],
    ["anubis", t.catAnubis],
    ["markets", t.catMarkets],
    ["security", t.catSecurity],
  ] as const;

  const filtered = cat === "all" ? articles : articles.filter((a) => a.category === cat);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        {cats.map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setCat(id)}
            className={`min-h-[40px] cursor-pointer rounded-full border px-4 text-xs font-semibold transition-colors ${
              cat === id
                ? "border-[var(--ap-ink)] bg-[var(--ap-ink)] text-white"
                : "border-[var(--ap-border-strong)] bg-[var(--ap-surface)] text-[var(--ap-ink-muted)] hover:text-[var(--ap-ink)]"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {filtered.map((art) => {
          const loc = art.locales[lang];
          return (
            <Link
              key={art.slug}
              href={`/${lang}/intel/${art.slug}/`}
              className="ap-card-interactive flex flex-col justify-between p-5 no-underline"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs text-[var(--ap-ink-subtle)]">
                  <span className="rounded-md bg-[var(--ap-surface-subtle)] px-2 py-0.5 font-semibold uppercase tracking-wide text-[var(--ap-ink-muted)]">
                    {art.category}
                  </span>
                  <time dateTime={art.date} className="font-mono-num">
                    {art.date}
                  </time>
                </div>
                <h2 className="font-display mt-3 text-lg font-semibold leading-snug text-[var(--ap-ink)]">
                  {loc.title}
                </h2>
                <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-[var(--ap-ink-muted)]">
                  {loc.summary}
                </p>
              </div>
              <div className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[var(--ap-emerald)]">
                {t.readDispatch}
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
