import liveSnapshotRaw from "../../data/live_snapshot.json";
import articlesRaw from "../../data/articles.json";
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
  category: "otc" | "liquidity" | "anubis" | "markets" | "security";
  target_ailgns_url: string;
  keywords: string[];
  locales: Record<Lang, ArticleLocale>;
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
