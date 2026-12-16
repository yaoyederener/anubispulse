import liveSnapshotRaw from "../../data/live_snapshot.json";
import articlesRaw from "../../data/articles.json";
import labProductsRaw from "../../data/lab_products.json";
import type { Lang } from "./i18n";

export interface PoolTelemetry {
  pair: string;
  symbol: string;
  price_dai: number;
  reserve_ailgns: number;
  reserve_token: number;
  tvl_dai: number;
  staked_tvl_dai: number;
  gauge_active: boolean;
  gross_apr_pct: number;
  carpool_442_est_apr_pct: number;
}

export interface LiveSnapshot {
  updated_utc: string;
  updated_date: string;
  source_note: string;
  anubis: {
    chain_id: number;
    block_number: number;
    epoch: number;
    ailgns_price_dai: number;
    ailgns_dai_tvl_dai: number;
    lgns_price_dai: number;
    glgns_price_dai: number;
    pools: {
      lgns: PoolTelemetry;
      glgns: PoolTelemetry;
    };
  };
  otc_benchmark: {
    saved_dai: number;
    trades: number;
    volume_dai: number;
  };
  macro_crypto: Record<string, { price_usd: number; change_24h_pct: number }>;
}

export interface ArticleLocale {
  title: string;
  summary: string;
  sections: [string, string][];
  faq: [string, string][];
}

export interface Article {
  slug: string;
  date: string;
  category: "otc" | "liquidity" | "anubis" | "markets" | "security" | "ai-crypto";
  target_ailgns_url: string;
  keywords: string[];
  locales: Record<Lang, ArticleLocale>;
}

export interface LabProductLocale {
  title: string;
  shortName: string;
  summary: string;
  ctaLabel: string;
  ctaNote: string;
  faq: [string, string][];
}

export interface LabProductInput {
  id: string;
  label: Record<Lang, string>;
  min: number;
  max: number;
  step: number;
  default: number;
  unit?: string;
}

export interface LabProduct {
  slug: string;
  kind: "agent_burn" | "perp_stress_otc" | "custom_calc";
  category: string;
  date: string;
  council_sponsors: string[];
  from_tag: string;
  cta_url: string;
  pro_dai?: number;
  output_multiplier?: number;
  inputs?: LabProductInput[];
  keywords: string[];
  locales: Record<Lang, LabProductLocale>;
}

export function getSnapshot(): LiveSnapshot {
  return liveSnapshotRaw as unknown as LiveSnapshot;
}

export function getArticles(): Article[] {
  return (articlesRaw as unknown as { articles: Article[] }).articles;
}

export function getArticleBySlug(slug: string): Article | undefined {
  return getArticles().find((a) => a.slug === slug);
}

export function getLabProducts(): LabProduct[] {
  return (labProductsRaw as unknown as { products: LabProduct[] }).products || [];
}

export function getLabProductBySlug(slug: string): LabProduct | undefined {
  return getLabProducts().find((p) => p.slug === slug);
}
