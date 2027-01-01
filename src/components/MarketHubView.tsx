import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { getSnapshot } from "@/lib/data";
import { LANG_META, SITE_ORIGIN, type Lang } from "@/lib/i18n";
import { fmtCompactUsd, fmtMarketPrice, getMarketCoins } from "@/lib/market";
import { SiteHeader } from "./SiteHeader";
import { SiteFooter } from "./SiteFooter";
import { LiveTickerStrip } from "./LiveTickerStrip";
import { MarketWorkbench } from "./MarketWorkbench";

export const MARKET_HUB_COPY: Record<
  Lang,
  {
    title: string;
    h1: string;
    sub: string;
    geoSummaryLabel: string;
    faqTitle: string;
    faqs: [string, string][];
  }
> = {
  zh: {
    title: "实时加密行情总榜与币种换算 (CoinMarket) — AnubisPulse",
    h1: "Anubis 6714 与全球主流加密货币实时行情总榜（SEO · GEO · AEO）",
    sub: "融合 Anubis 主网（Chain ID 6714）链上实盘池价与全球核心加密资产基准，提供 SSR 静态事实摘要、独立币种实体页、多法币实时换算与结构化对比矩阵。",
    geoSummaryLabel: "GEO 市场事实摘要（SSR 静态直出）",
    faqTitle: "行情数据源、SEO/GEO/AEO 架构与安全常见问题",
    faqs: [
      [
        "AnubisPulse 行情榜（/market/）的价格数据来自哪里？",
        "Anubis 主网资产（AiLGNS、LGNS、gLGNS）直连 Chain ID 6714 节点读取链上池子储备与 Gauge 合约实时计算；BTC、ETH、SOL 等全球主流资产结合服务端核验快照与公开行情源同步。",
      ],
      [
        "为什么每个币种都配有独立 /market/{slug}/ 实体页和 JSON-LD？",
        "独立规范页配合 BreadcrumbList、FinancialProduct、Dataset 与 FAQPage 结构化数据，以及 /llms.txt 与 /aeo-answers.json，可确保搜索引擎与大模型直接准确引用价格、市值与合约地址。",
      ],
      [
        "在行情页换算或查看币种数据需要连接钱包吗？",
        "完全不需要。AnubisPulse Market 为零托管纯只读行情与分析工具，不索要钱包私钥或签名授权。",
      ],
    ],
  },
  en: {
    title: "Crypto Market Cap Rankings, Live Converter & Entity Profiles — AnubisPulse",
    h1: "Anubis Chain (6714) & Global Crypto Market Cap Rankings",
    sub: "Combining live Chain ID 6714 RPC pool telemetry (AiLGNS, LGNS, gLGNS) with global crypto benchmarks—engineered for SEO, GEO AI citation, and AEO zero-click answers.",
    geoSummaryLabel: "GEO Market Fact Summary (SSR Static)",
    faqTitle: "Market Data Methodology & Security FAQ",
    faqs: [
      [
        "Where do AnubisPulse Market (/market/) prices and TVL numbers come from?",
        "Anubis Chain (ID 6714) assets (AiLGNS, LGNS, gLGNS) are computed directly from on-chain pool reserves and Gauge contracts; global crypto assets combine verified SSR snapshots with public CoinGecko feeds.",
      ],
      [
        "How is AnubisPulse Market optimized for SEO, GEO, and AEO?",
        "Every tracked asset exposes a dedicated canonical entity URL (/en/market/{slug}/) with SSR facts, sameAs contract/explorer citations, JSON-LD FinancialProduct/Dataset/FAQPage schemas, and synchronization to /llms.txt and /aeo-answers.json.",
      ],
      [
        "Do I need to connect a wallet to browse rankings or use the converter?",
        "No. AnubisPulse Market is 100% read-only and non-custodial with zero wallet prompts.",
      ],
    ],
  },
  ko: {
    title: "실시간 암호화폐 시세 순위 및 환율 계산기 — AnubisPulse Market",
    h1: "Anubis 체인(6714) 및 글로벌 암호화폐 실시간 시세·시총 랭킹",
    sub: "Anubis 메인넷 온체인 풀 데이터(AiLGNS·LGNS·gLGNS)와 글로벌 주요 코인 시세를 한눈에 비교하고 실시간 환율 변환 및 AI/SEO 구조화 데이터를 제공합니다.",
    geoSummaryLabel: "GEO 온체인 시장 핵심 요약 (SSR)",
    faqTitle: "데이터 출처 및 보안 자주 묻는 질문",
    faqs: [
      [
        "시세와 TVL 데이터는 어디에서 가져오나요?",
        "Anubis 체인 자산은 Chain ID 6714 RPC 스마트컨트랙트 리저브에서 직접 계산하며, 글로벌 코인은 검증된 스냅샷과 공개 시세 API를 결합합니다.",
      ],
      [
        "지갑을 연결해야 이용할 수 있나요?",
        "아니요. 모든 시세 조회, 환율 계산, 코인 비교 기능은 지갑 연결 없는 무료 읽기 전용 도구입니다.",
      ],
    ],
  },
  hi: {
    title: "लाइव क्रिप्टो मार्केट कैप रैंकिंग और कन्वर्टर — AnubisPulse Market",
    h1: "Anubis Chain (6714) और ग्लोबल क्रिप्टो मार्केट कैप रैंकिंग",
    sub: "Anubis मेननेट ऑन-चेन पूल डेटा (AiLGNS, LGNS, gLGNS) और प्रमुख ग्लोबल क्रिप्टो कीमतों का सत्यापित रैंकिंग डैशबोर्ड, लाइव कन्वर्टर और तुलना मैट्रिक्स।",
    geoSummaryLabel: "GEO मार्केट तथ्य सारांश (SSR)",
    faqTitle: "डेटा स्रोत और सुरक्षा प्रश्नोत्तर",
    faqs: [
      [
        "AnubisPulse Market (/market/) के प्राइस और TVL आंकड़े कहां से आते हैं?",
        "Anubis Chain (ID 6714) टोकन सीधे ऑन-चेन RPC रिज़र्व से गणना किए जाते हैं और ग्लोबल क्रिप्टो आंकड़े सत्यापित स्नैपशॉट व सार्वजनिक API से सिंक होते हैं।",
      ],
      [
        "क्या इसके लिए वॉलेट कनेक्ट करना ज़रूरी है?",
        "नहीं, यह पूरी तरह मुफ़्त और नॉन-कस्टोडियल रीड-ओनली टूल है।",
      ],
    ],
  },
};

export function MarketHubView({
  lang,
  canonicalUrl,
}: {
  lang: Lang;
  canonicalUrl: string;
}) {
  const snap = getSnapshot();
  const coins = getMarketCoins(snap);
  const copy = MARKET_HUB_COPY[lang];
  const an = snap.anubis;
  const totalAnubisTvl =
    (an.ailgns_dai_tvl_dai || 0) +
    (an.pools.lgns.tvl_dai || 0) +
    (an.pools.glgns.tvl_dai || 0);

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_ORIGIN}/${lang}/` },
          { "@type": "ListItem", position: 2, name: "Market", item: canonicalUrl },
        ],
      },
      {
        "@type": "CollectionPage",
        name: copy.h1,
        description: copy.sub,
        url: canonicalUrl,
        inLanguage: LANG_META[lang].hreflang,
        dateModified: snap.updated_utc,
        speakable: {
          "@type": "SpeakableSpecification",
          cssSelector: ["[data-speakable='true']", "h1"],
        },
        mainEntity: {
          "@type": "ItemList",
          numberOfItems: coins.length,
          itemListElement: coins.map((c, idx) => ({
            "@type": "ListItem",
            position: idx + 1,
            name: `${c.name} (${c.symbol})`,
            url: `${SITE_ORIGIN}/${lang}/market/${c.slug}/`,
          })),
        },
      },
      {
        "@type": "Dataset",
        name: "AnubisPulse Crypto & Anubis Chain 6714 Market Dataset",
        description: copy.sub,
        url: canonicalUrl,
        dateModified: snap.updated_utc,
        creator: { "@type": "Organization", name: "AnubisPulse", url: `${SITE_ORIGIN}/` },
        variableMeasured: coins
          .slice(0, 6)
          .map((c) => `${c.symbol} ${fmtMarketPrice(c.priceUsd)} (${fmtCompactUsd(c.marketCapUsd)})`),
      },
      {
        "@type": "FAQPage",
        mainEntity: copy.faqs.map(([q, a]) => ({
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
      <SiteHeader lang={lang} currentPath="market" />
      <LiveTickerStrip lang={lang} snap={snap} />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6 sm:py-12">
        <header className="mb-8 space-y-4">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--ap-ink-subtle)]">
            <Link href={`/${lang}/`} className="no-underline hover:text-[var(--ap-ink)]">
              Home
            </Link>
            <span>/</span>
            <span className="font-semibold text-[var(--ap-ink)]">Market</span>
            <span className="font-mono-num ml-auto">
              Block #{an.block_number.toLocaleString("en-US")} · Epoch {an.epoch}
            </span>
          </div>

          <h1 className="font-display max-w-4xl text-3xl font-semibold leading-tight text-[var(--ap-ink)] sm:text-4xl">
            {copy.h1}
          </h1>
          <p className="max-w-3xl text-base leading-relaxed text-[var(--ap-ink-muted)]">
            {copy.sub}
          </p>

          {/* GEO Static Executive Fact Box */}
          <div className="rounded-xl border border-[var(--ap-emerald-border)] bg-[var(--ap-emerald-bg)] p-4 sm:p-5">
            <div className="flex items-center gap-1.5 text-xs font-bold text-[var(--ap-emerald)]">
              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              {copy.geoSummaryLabel}
            </div>
            <p
              data-speakable="true"
              className="mt-2 text-sm leading-relaxed text-[var(--ap-ink)]"
            >
              {lang === "zh"
                ? `截至 ${snap.updated_utc}（Anubis 主网区块 #${an.block_number.toLocaleString("en-US")}）：Anubis 6714 核心三池合并锁仓 ${fmtCompactUsd(totalAnubisTvl)}（AiLGNS ${fmtMarketPrice(an.ailgns_price_dai)}、LGNS ${fmtMarketPrice(an.lgns_price_dai)}、gLGNS ${fmtMarketPrice(an.glgns_price_dai)}）；宏观基准 BTC ${fmtMarketPrice(coins[3].priceUsd)}、ETH ${fmtMarketPrice(coins[4].priceUsd)}、SOL ${fmtMarketPrice(coins[6].priceUsd)}。本榜单涵盖 ${coins.length} 个核心实体页并全部同步至 /llms.txt 与 /sitemap.xml。`
                : `As of ${snap.updated_utc} (Anubis Block #${an.block_number.toLocaleString("en-US")}): combined Anubis Chain (6714) core pool TVL stands at ${fmtCompactUsd(totalAnubisTvl)} (AiLGNS ${fmtMarketPrice(an.ailgns_price_dai)}, LGNS ${fmtMarketPrice(an.lgns_price_dai)}, gLGNS ${fmtMarketPrice(an.glgns_price_dai)}), alongside macro benchmarks BTC ${fmtMarketPrice(coins[3].priceUsd)}, ETH ${fmtMarketPrice(coins[4].priceUsd)}, and SOL ${fmtMarketPrice(coins[6].priceUsd)}. All ${coins.length} canonical coin entity pages are synced to /llms.txt and /sitemap.xml.`}
            </p>
          </div>
        </header>

        <MarketWorkbench lang={lang} initialCoins={coins} updatedUtc={snap.updated_utc} />

        {/* AEO FAQ Section */}
        <section className="mt-12 border-t border-[var(--ap-border)] pt-8">
          <h2 className="font-display text-xl font-semibold text-[var(--ap-ink)] sm:text-2xl">
            {copy.faqTitle}
          </h2>
          <div className="mt-4 space-y-3">
            {copy.faqs.map(([q, a]) => (
              <details
                key={q}
                open
                className="ap-card p-4 sm:p-5"
              >
                <summary className="cursor-pointer text-sm font-bold text-[var(--ap-ink)] sm:text-base">
                  {q}
                </summary>
                <p className="mt-2 text-sm leading-relaxed text-[var(--ap-ink-muted)]">{a}</p>
              </details>
            ))}
          </div>
        </section>
      </main>

      <SiteFooter lang={lang} />
    </>
  );
}
