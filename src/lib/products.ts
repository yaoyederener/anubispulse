import cryptoProductsRaw from "../../data/crypto_products.json";
import type { Lang } from "./i18n";

export type ProductSlug =
  | "coingecko-radar"
  | "coinmarketcap-sentiment"
  | "dexscreener-pools"
  | "dextools-score"
  | "coinglass-derivatives"
  | "tradingview-signals"
  | "artemis-chains"
  | "tokenterminal-revenue"
  | "polymarket-odds"
  | "cryptobubbles-heatmap";

export type ProductCategory = "markets" | "onchain" | "derivatives" | "fundamentals" | "predictions";

export interface ProductLocale {
  title: string;
  shortTitle: string;
  tagline: string;
  directAnswer: string;
  ctaLabel: string;
  ctaNote: string;
  faqs: [string, string][];
}

export interface CryptoProduct {
  slug: ProductSlug;
  index: number;
  benchmark: string;
  benchmarkDomain: string;
  category: ProductCategory;
  ctaRoute: string;
  ctaUrl: string;
  keywords: string[];
  locales: Record<Lang, ProductLocale>;
}

export interface ProductsHubLocale {
  navLabel: string;
  badge: string;
  title: string;
  subtitle: string;
  directAnswer: string;
  openProduct: string;
  ctaTitle: string;
  ctaDesc: string;
  ctaBtn: string;
  faqTitle: string;
  faqs: [string, string][];
}

interface CryptoProductsPayload {
  version: number;
  attribution_param: string;
  hub: Record<Lang, ProductsHubLocale>;
  products: CryptoProduct[];
}

const DATA = cryptoProductsRaw as unknown as CryptoProductsPayload;

export const PRODUCT_CATEGORY_LABELS: Record<
  ProductCategory | "all",
  Record<Lang, string>
> = {
  all: { zh: "全部 10 款", en: "All 10", ko: "전체 10종", hi: "सभी 10" },
  markets: { zh: "行情与热力", en: "Markets & Heat", ko: "시세 · 히트맵", hi: "मार्केट व हीटमैप" },
  onchain: { zh: "链上热池评分", en: "DEX & Pools", ko: "DEX · 풀 분석", hi: "DEX और पूल" },
  derivatives: { zh: "合约与技术面", en: "Perps & TA", ko: "선물 · 기술지표", hi: "पर्प्स व सिग्नल" },
  fundamentals: { zh: "公链与估值", en: "Chains & P/S", ko: "체인 · 밸류에이션", hi: "चेन व मूल्यांकन" },
  predictions: { zh: "预测与赔率", en: "Predictions", ko: "예측시장", hi: "प्रेडिक्शन" },
};

export function getProductsHubCopy(lang: Lang): ProductsHubLocale {
  return DATA.hub[lang];
}

export function getCryptoProducts(): CryptoProduct[] {
  return DATA.products;
}

export function getCryptoProductBySlug(slug: string): CryptoProduct | undefined {
  return DATA.products.find((p) => p.slug === slug);
}
