import rawEntities from "../../data/crypto_product_entities.json";
import type { Lang } from "./i18n";
import type { ProductSlug } from "./products";

export interface EntityMetricCard {
  label: Record<Lang, string>;
  value: string;
  delta?: string;
  tone?: "emerald" | "danger" | "amber" | "neutral";
  note: Record<Lang, string>;
}

export interface EntityRadarAxis {
  label: Record<Lang, string>;
  score: number;
  benchmarkScore: number;
}

export interface EntityPresetConfig {
  // CoinGeckoRadarPanel
  radarCategory?: string;
  radarSearch?: string;
  radarSortKey?: "rank" | "price" | "chg24h" | "chg7d" | "mcap" | "vol24h";
  radarSortAsc?: boolean;
  radarConvSym?: string;
  // CmcSentimentPanel
  sentimentTf?: "24h" | "7d" | "30d";
  sentimentHighlightSector?: string;
  sentimentFocusRange?: string;
  // DexScreenerPoolsPanel
  dexChainFilter?: string;
  dexInitialQuery?: string;
  dexSortBy?: "liquidityUsd" | "vol24hUsd" | "chg24h";
  // DexToolsScorePanel
  scorePresetKey?: string;
  scorePreset?: {
    liquidity: number;
    vol24h: number;
    buyTax: number;
    sellTax: number;
    top10Pct: number;
    lpLockPct: number;
    verified: boolean;
    renounced: boolean;
    tradeUsd: number;
  };
  // CoinglassDerivativesPanel
  derivSymbol?: string;
  derivLeverage?: number;
  derivFunding8h?: number;
  derivNotional?: number;
  // TradingViewSignalsPanel
  tvMethod?: "classic" | "fibonacci" | "woodie" | "camarilla";
  tvAssetSym?: string;
  tvRsi?: number;
  tvBbPct?: number;
  tvMacdHist?: number;
  tvEmaAbove?: boolean;
  // ArtemisChainsPanel
  chainA?: string;
  chainB?: string;
  chainArch?: string;
  chainSortBy?: "tvlUsd" | "daa" | "tps" | "gasUsd" | "stableFlow30d";
  // TokenTerminalRevenuePanel
  ttSector?: string;
  ttProtocolId?: string;
  ttFdvM?: number;
  ttAnnFeesM?: number;
  ttTakeRatePct?: number;
  ttHolderSharePct?: number;
  // PolymarketOddsPanel
  pmCategory?: string;
  pmMarketId?: string;
  pmYesCents?: number;
  pmMyProbPct?: number;
  pmKellyFrac?: 0.25 | 0.5 | 1;
  // CryptoBubblesHeatmapPanel
  bubbleSector?: string;
  bubbleSizeBy?: "change" | "mcap" | "vol24h";
  bubbleTf?: "24h" | "7d";
  bubbleSelectedId?: string;
  bubbleLimit?: number;
}

export interface EntityLocale {
  title: string;
  shortTitle: string;
  badge: string;
  tagline: string;
  directAnswer: string;
  keyTakeaways: string[];
  methodologyNote: string;
  ctaLabel: string;
  ctaNote: string;
  faqs: [string, string][];
}

export interface CryptoProductEntity {
  productSlug: ProductSlug;
  entitySlug: string;
  index: number;
  ctaRoute: string;
  ctaUrl: string;
  keywords: string[];
  preset: EntityPresetConfig;
  metrics: EntityMetricCard[];
  radar: EntityRadarAxis[];
  locales: Record<Lang, EntityLocale>;
}

interface EntitiesPayload {
  version: number;
  attribution_param: string;
  total_entities: number;
  total_localized_pages: number;
  entities: CryptoProductEntity[];
}

export interface LocalizedEntitySummary {
  productSlug: ProductSlug;
  entitySlug: string;
  index: number;
  shortTitle: string;
  title: string;
  badge: string;
  tagline: string;
  leadMetricValue: string;
  leadMetricLabel: string;
  ctaRoute: string;
  keywords: string[];
}

const DATA = rawEntities as unknown as EntitiesPayload;

export function getAllProductEntities(): CryptoProductEntity[] {
  return DATA.entities;
}

export function getEntitiesByProduct(productSlug: ProductSlug): CryptoProductEntity[] {
  return DATA.entities.filter((e) => e.productSlug === productSlug);
}

export function getProductEntity(
  productSlug: string,
  entitySlug: string
): CryptoProductEntity | undefined {
  return DATA.entities.find(
    (e) => e.productSlug === productSlug && e.entitySlug === entitySlug
  );
}

export function getLocalizedEntitySummaries(lang: Lang): LocalizedEntitySummary[] {
  return DATA.entities.map((e) => {
    const loc = e.locales[lang];
    const lead = e.metrics[0];
    return {
      productSlug: e.productSlug,
      entitySlug: e.entitySlug,
      index: e.index,
      shortTitle: loc.shortTitle,
      title: loc.title,
      badge: loc.badge,
      tagline: loc.tagline,
      leadMetricValue: lead ? lead.value : "",
      leadMetricLabel: lead ? lead.label[lang] : "",
      ctaRoute: e.ctaRoute,
      keywords: e.keywords,
    };
  });
}

export function getCrossProductSpotlights(
  excludeProductSlug: ProductSlug,
  seedIndex: number,
  count = 4
): CryptoProductEntity[] {
  const pool = DATA.entities.filter((e) => e.productSlug !== excludeProductSlug);
  if (pool.length <= count) return pool;
  const picks: CryptoProductEntity[] = [];
  const usedProds = new Set<string>();
  const step = Math.max(1, Math.floor(pool.length / count));
  for (let i = 0; i < pool.length && picks.length < count; i++) {
    const candidate = pool[(seedIndex * 3 + i * step) % pool.length];
    if (!usedProds.has(candidate.productSlug)) {
      usedProds.add(candidate.productSlug);
      picks.push(candidate);
    }
  }
  return picks;
}
