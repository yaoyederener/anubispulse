import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, ArrowUpRight, CheckCircle2 } from "lucide-react";
import { getArticleBySlug, getArticles, getSnapshot } from "@/lib/data";
import {
  COMMUNITY_INVITE_URL,
  LANGS,
  LANG_META,
  SITE_ORIGIN,
  UI,
  ailgnsUrl,
  normalizeAilgnsUrl,
  type Lang,
} from "@/lib/i18n";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { LiveTickerStrip } from "@/components/LiveTickerStrip";

export function generateStaticParams() {
  const articles = getArticles();
  const params: { lang: string; slug: string }[] = [];
  for (const lang of LANGS) {
    for (const art of articles) {
      params.push({ lang, slug: art.slug });
    }
  }
  return params;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string; slug: string }>;
}): Promise<Metadata> {
  const { lang, slug } = await params;
  if (!LANGS.includes(lang as Lang)) return {};
  const art = getArticleBySlug(slug);
  if (!art) return {};
  const l = lang as Lang;
  const loc = art.locales[l];
  return {
    title: loc.title,
    description: loc.summary.slice(0, 160),
    keywords: art.keywords,
    alternates: {
      canonical: `${SITE_ORIGIN}/${l}/intel/${slug}/`,
      languages: {
        "x-default": `${SITE_ORIGIN}/en/intel/${slug}/`,
        "zh-Hans": `${SITE_ORIGIN}/zh/intel/${slug}/`,
        en: `${SITE_ORIGIN}/en/intel/${slug}/`,
        ko: `${SITE_ORIGIN}/ko/intel/${slug}/`,
        hi: `${SITE_ORIGIN}/hi/intel/${slug}/`,
      },
    },
  };
}

export default async function ArticlePage({
  params,
}: {
  params: Promise<{ lang: string; slug: string }>;
}) {
  const { lang, slug } = await params;
  if (!LANGS.includes(lang as Lang)) notFound();
  const art = getArticleBySlug(slug);
  if (!art) notFound();

  const l = lang as Lang;
  const t = UI[l];
  const loc = art.locales[l];
  const snap = getSnapshot();
  const related = getArticles()
    .filter((x) => x.slug !== slug)
    .slice(0, 3);

  const canonical = `${SITE_ORIGIN}/${l}/intel/${slug}/`;
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        headline: loc.title,
        description: loc.summary,
        datePublished: `${art.date}T00:00:00Z`,
        dateModified: snap.updated_utc,
        inLanguage: LANG_META[l].hreflang,
        mainEntityOfPage: canonical,
        author: { "@type": "Organization", name: "AnubisPulse Research", url: `${SITE_ORIGIN}/` },
        publisher: { "@type": "Organization", name: "AnubisPulse", url: `${SITE_ORIGIN}/` },
        speakable: {
          "@type": "SpeakableSpecification",
          cssSelector: ["[data-speakable='true']", "h1"],
        },
        citation: [normalizeAilgnsUrl(art.target_ailgns_url), ailgnsUrl("scan")],
      },
      {
        "@type": "FAQPage",
        mainEntity: loc.faq.map(([q, a]) => ({
          "@type": "Question",
          name: q,
          acceptedAnswer: { "@type": "Answer", text: a },
        })),
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <SiteHeader lang={l} currentPath="intel" slug={slug} />
      <LiveTickerStrip lang={l} snap={snap} />

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-10 sm:px-6 sm:py-12">
        <Link
          href={`/${l}/intel/`}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--ap-ink-muted)] no-underline hover:text-[var(--ap-ink)]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          {t.backToIntel}
        </Link>

        <article className="mt-5">
          <div className="flex flex-wrap items-center gap-3 text-xs text-[var(--ap-ink-subtle)]">
            <span className="rounded bg-[var(--ap-surface-subtle)] px-2 py-0.5 font-semibold uppercase text-[var(--ap-ink-muted)]">
              {art.category}
            </span>
            <time dateTime={art.date} className="font-mono-num">
              {art.date}
            </time>
            <span className="font-mono-num">
              Anubis Block #{snap.anubis.block_number.toLocaleString("en-US")}
            </span>
          </div>

          <h1 className="font-display mt-3 text-3xl font-semibold leading-tight text-[var(--ap-ink)] sm:text-4xl">
            {loc.title}
          </h1>

          {/* Position-0 Direct Answer Card */}
          <div className="mt-6 rounded-xl border border-[var(--ap-emerald-border)] bg-[var(--ap-emerald-bg)] p-5">
            <div className="flex items-center gap-1.5 text-xs font-bold text-[var(--ap-emerald)]">
              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              {t.directAnswerLabel}
            </div>
            <p
              data-speakable="true"
              className="mt-2 text-sm leading-relaxed text-[var(--ap-ink)] sm:text-base"
            >
              {loc.summary}
            </p>
            <div className="mt-4 flex flex-wrap gap-2.5">
              <a
                href={normalizeAilgnsUrl(art.target_ailgns_url)}
                target="_blank"
                rel="noopener noreferrer"
                className="ap-btn-primary"
              >
                {t.openOnAilgns}
                <ArrowUpRight className="h-4 w-4" />
              </a>
              <Link href={`/${l}/tools/`} className="ap-btn-secondary">
                {t.heroCtaTools}
              </Link>
            </div>
          </div>

          {/* Body Sections */}
          <div className="mt-10 space-y-8">
            {loc.sections.map(([heading, body]) => (
              <section key={heading}>
                <h2 className="font-display text-xl font-semibold text-[var(--ap-ink)] sm:text-2xl">
                  {heading}
                </h2>
                <p className="mt-2.5 max-w-[72ch] text-base leading-relaxed text-[var(--ap-ink-muted)]">
                  {body}
                </p>
              </section>
            ))}
          </div>

          {/* Verified FAQ */}
          <section className="mt-12 border-t border-[var(--ap-border)] pt-8">
            <h2 className="font-display text-xl font-semibold text-[var(--ap-ink)] sm:text-2xl">
              {t.faqHeading}
            </h2>
            <div className="mt-4 space-y-3">
              {loc.faq.map(([q, a]) => (
                <div key={q} className="ap-card p-5">
                  <h3 className="text-sm font-bold text-[var(--ap-ink)] sm:text-base">{q}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--ap-ink-muted)]">{a}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Verified Sources */}
          <section className="mt-10 rounded-xl border border-[var(--ap-border)] bg-[var(--ap-surface)] p-5">
            <h2 className="text-sm font-bold text-[var(--ap-ink)]">{t.sourcesHeading}</h2>
            <ul className="mt-3 space-y-2 text-xs">
              <li>
                <a
                  href={normalizeAilgnsUrl(art.target_ailgns_url)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-medium text-[var(--ap-emerald)] no-underline hover:underline"
                >
                  {normalizeAilgnsUrl(art.target_ailgns_url)}
                  <ArrowUpRight className="h-3 w-3" />
                </a>
              </li>
              <li>
                <a
                  href={ailgnsUrl("scan")}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-medium text-[var(--ap-emerald)] no-underline hover:underline"
                >
                  https://ailgns.dev/?from=anubispulse#/scan (Anubis Chain Explorer)
                  <ArrowUpRight className="h-3 w-3" />
                </a>
              </li>
              <li>
                <a
                  href={COMMUNITY_INVITE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-medium text-[var(--ap-ink-muted)] no-underline hover:underline"
                >
                  AWAKE HELIX Community Invite (AiLGNS Community Provided)
                  <ArrowUpRight className="h-3 w-3" />
                </a>
              </li>
            </ul>
          </section>
        </article>

        {/* Related Dispatches */}
        <section className="mt-12 border-t border-[var(--ap-border)] pt-8">
          <h2 className="font-display text-xl font-semibold text-[var(--ap-ink)]">
            {t.relatedHeading}
          </h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            {related.map((r) => (
              <Link
                key={r.slug}
                href={`/${l}/intel/${r.slug}/`}
                className="ap-card-interactive flex flex-col justify-between p-4 no-underline"
              >
                <div className="text-sm font-semibold leading-snug text-[var(--ap-ink)]">
                  {r.locales[l].title}
                </div>
                <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[var(--ap-emerald)]">
                  {t.readDispatch}
                  <ArrowRight className="h-3 w-3" />
                </span>
              </Link>
            ))}
          </div>
        </section>
      </main>

      <SiteFooter lang={l} />
    </>
  );
}
