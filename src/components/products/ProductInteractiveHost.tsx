"use client";

import type { LiveSnapshot } from "@/lib/data";
import type { Lang } from "@/lib/i18n";
import type { ProductSlug } from "@/lib/products";
import type { EntityPresetConfig } from "@/lib/productEntities";
import { CoinGeckoRadarPanel } from "./CoinGeckoRadarPanel";
import { CmcSentimentPanel } from "./CmcSentimentPanel";
import { DexScreenerPoolsPanel } from "./DexScreenerPoolsPanel";
import { DexToolsScorePanel } from "./DexToolsScorePanel";
import { CoinglassDerivativesPanel } from "./CoinglassDerivativesPanel";
import { TradingViewSignalsPanel } from "./TradingViewSignalsPanel";
import { ArtemisChainsPanel } from "./ArtemisChainsPanel";
import { TokenTerminalRevenuePanel } from "./TokenTerminalRevenuePanel";
import { PolymarketOddsPanel } from "./PolymarketOddsPanel";
import { CryptoBubblesHeatmapPanel } from "./CryptoBubblesHeatmapPanel";

export function ProductInteractiveHost({
  slug,
  lang,
  snap,
  preset,
}: {
  slug: ProductSlug;
  lang: Lang;
  snap: LiveSnapshot;
  preset?: EntityPresetConfig;
}) {
  switch (slug) {
    case "coingecko-radar":
      return <CoinGeckoRadarPanel lang={lang} snap={snap} preset={preset} />;
    case "coinmarketcap-sentiment":
      return <CmcSentimentPanel lang={lang} preset={preset} />;
    case "dexscreener-pools":
      return <DexScreenerPoolsPanel lang={lang} snap={snap} preset={preset} />;
    case "dextools-score":
      return <DexToolsScorePanel lang={lang} snap={snap} preset={preset} />;
    case "coinglass-derivatives":
      return <CoinglassDerivativesPanel lang={lang} snap={snap} preset={preset} />;
    case "tradingview-signals":
      return <TradingViewSignalsPanel lang={lang} snap={snap} preset={preset} />;
    case "artemis-chains":
      return <ArtemisChainsPanel lang={lang} snap={snap} preset={preset} />;
    case "tokenterminal-revenue":
      return <TokenTerminalRevenuePanel lang={lang} snap={snap} preset={preset} />;
    case "polymarket-odds":
      return <PolymarketOddsPanel lang={lang} preset={preset} />;
    case "cryptobubbles-heatmap":
      return <CryptoBubblesHeatmapPanel lang={lang} snap={snap} preset={preset} />;
  }
}
