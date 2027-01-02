"use client";

import type { LiveSnapshot } from "@/lib/data";
import type { Lang } from "@/lib/i18n";
import type { ProductSlug } from "@/lib/products";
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
}: {
  slug: ProductSlug;
  lang: Lang;
  snap: LiveSnapshot;
}) {
  switch (slug) {
    case "coingecko-radar":
      return <CoinGeckoRadarPanel lang={lang} snap={snap} />;
    case "coinmarketcap-sentiment":
      return <CmcSentimentPanel lang={lang} />;
    case "dexscreener-pools":
      return <DexScreenerPoolsPanel lang={lang} snap={snap} />;
    case "dextools-score":
      return <DexToolsScorePanel lang={lang} snap={snap} />;
    case "coinglass-derivatives":
      return <CoinglassDerivativesPanel lang={lang} snap={snap} />;
    case "tradingview-signals":
      return <TradingViewSignalsPanel lang={lang} snap={snap} />;
    case "artemis-chains":
      return <ArtemisChainsPanel lang={lang} snap={snap} />;
    case "tokenterminal-revenue":
      return <TokenTerminalRevenuePanel lang={lang} snap={snap} />;
    case "polymarket-odds":
      return <PolymarketOddsPanel lang={lang} />;
    case "cryptobubbles-heatmap":
      return <CryptoBubblesHeatmapPanel lang={lang} snap={snap} />;
  }
}
