import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Flame, Sparkles } from "lucide-react";
import { getLabProducts, getSnapshot } from "@/lib/data";
import { LANGS, SITE_ORIGIN, type Lang } from "@/lib/i18n";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { LiveTickerStrip } from "@/components/LiveTickerStrip";

const LAB_COPY: Record<Lang, { h1: string; sub: string; badge: string; openBtn: string }> = {
  zh: {
    h1: "AI × 加密自主产品实验室（免费互动工具矩阵）",
    sub: "由 6 大前沿模型联席选题并结合实时链上与 AI 行情持续迭代：每个工具 10 秒出结果、免连钱包、支持一键生成分享战绩卡，不碰私钥。",
    badge: "AI 自主选题 · 实时互动",
    openBtn: "立即体验工具",
  },
  en: {
    h1: "AI × Crypto Autonomous Micro-Product Lab",
    sub: "Interactive zero-custody calculators and stress simulators selected by our 6-model frontier council and grounded in live AI & on-chain telemetry. 10-second results, zero login, shareable scorecards.",
    badge: "AI-Built · Live Interactive",
    openBtn: "Launch Tool",
  },
  ko: {
    h1: "AI × 크립토 자율 마이크로 프로덕트 랩",
    sub: "6대 프론티어 모델 위원회가 선정한 실시간 무료 인터랙티브 도구 모음. 지갑 연결 없이 10초 만에 결과를 산출하고 카드를 공유하세요.",
    badge: "AI 자율 제작 · 실시간",
    openBtn: "도구 열기",
  },
  hi: {
    h1: "AI × क्रिप्टो ऑटोनॉमस माइक्रो-प्रोडक्ट लैब",
    sub: "6-मॉडल फ्रंटियर काउंसिल द्वारा चुने गए मुफ़्त नॉन-कस्टोडियल इंटरैक्टिव टूल — बिना वॉलेट कनेक्ट किए 10 सेकंड में परिणाम और शेयर कार्ड पाएं।",
    badge: "AI निर्मित · लाइव टूल",
    openBtn: "टूल खोलें",
  },
};

export function generateStaticParams() {
  return LANGS.map((lang) => ({ lang }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  if (!LANGS.includes(lang as Lang)) return {};
  const l = lang as Lang;
  const c = LAB_COPY[l];
  return {
    title: `${c.h1} — AnubisPulse`,
    description: c.sub,
    alternates: {
      canonical: `${SITE_ORIGIN}/${l}/lab/`,
      languages: {
        "x-default": `${SITE_ORIGIN}/en/lab/`,
        "zh-Hans": `${SITE_ORIGIN}/zh/lab/`,
        en: `${SITE_ORIGIN}/en/lab/`,
        ko: `${SITE_ORIGIN}/ko/lab/`,
        hi: `${SITE_ORIGIN}/hi/lab/`,
      },
    },
  };
}

export default async function LabDirectoryPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!LANGS.includes(lang as Lang)) notFound();
  const l = lang as Lang;
  const c = LAB_COPY[l];
  const snap = getSnapshot();
  const products = getLabProducts();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: c.h1,
    description: c.sub,
    url: `${SITE_ORIGIN}/${l}/lab/`,
    hasPart: products.map((p) => ({
      "@type": "SoftwareApplication",
      name: p.locales[l].title,
      url: `${SITE_ORIGIN}/${l}/lab/${p.slug}/`,
      applicationCategory: "FinanceApplication",
      operatingSystem: "Web",
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <SiteHeader lang={l} currentPath="lab" />
      <LiveTickerStrip lang={l} snap={snap} />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6 sm:py-12">
        <div className="max-w-3xl">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--ap-emerald-border)] bg-[var(--ap-emerald-bg)] px-3 py-1 text-xs font-semibold text-[var(--ap-emerald)]">
            <Sparkles className="h-3.5 w-3.5" />
            {c.badge}
          </span>
          <h1 className="mt-3 font-display text-3xl font-semibold text-[var(--ap-ink)] sm:text-4xl">
            {c.h1}
          </h1>
          <p data-speakable="true" className="mt-3 text-base leading-relaxed text-[var(--ap-ink-muted)]">
            {c.sub}
          </p>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-2">
          {products.map((p) => {
            const loc = p.locales[l];
            return (
              <article
                key={p.slug}
                className="ap-card flex flex-col justify-between p-6 transition-colors hover:border-[var(--ap-emerald)]"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="inline-flex items-center gap-1 rounded-full bg-[var(--ap-emerald-bg)] px-2.5 py-0.5 font-semibold text-[var(--ap-emerald)]">
                      <Flame className="h-3 w-3" />
                      {p.council_sponsors.slice(0, 2).join(" + ")}
                    </span>
                    <span className="font-mono text-[var(--ap-ink-subtle)]">{p.date}</span>
                  </div>
                  <h2 className="mt-3 font-display text-xl font-semibold text-[var(--ap-ink)]">
                    <Link
                      href={`/${l}/lab/${p.slug}/`}
                      className="text-[var(--ap-ink)] no-underline hover:text-[var(--ap-emerald)]"
                    >
                      {loc.title}
                    </Link>
                  </h2>
                  <p className="mt-2.5 text-sm leading-relaxed text-[var(--ap-ink-muted)]">
                    {loc.summary}
                  </p>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-[var(--ap-border)] pt-4">
                  <span className="font-mono text-[11px] text-[var(--ap-ink-subtle)]">
                    Free Core · Non-Custodial
                  </span>
                  <Link href={`/${l}/lab/${p.slug}/`} className="ap-btn-primary text-xs">
                    {c.openBtn}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </main>

      <SiteFooter lang={l} />
    </>
  );
}
