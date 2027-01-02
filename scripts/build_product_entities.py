#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Assemble and validate data/crypto_product_entities.json (75 entities x 4 languages = 300 pages).
"""
from __future__ import annotations

import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "scripts"))

from _entities_part1 import build_part1
from _entities_part2 import build_part2

EXPECTED: dict[str, list[str]] = {
    "coingecko-radar": [
        "layer-1", "layer-2", "defi-bluechips", "stablecoins",
        "ai-crypto", "rwa-tokens", "meme-leaders", "anubis-ecosystem",
    ],
    "coinmarketcap-sentiment": [
        "extreme-fear-playbook", "greed-top-signals", "btc-dominance",
        "altcoin-season-index", "stablecoin-ssr", "funding-sentiment", "macro-liquidity-cycle",
    ],
    "dexscreener-pools": [
        "anubis-pools", "solana-pools", "ethereum-pools", "base-pools",
        "bsc-pools", "arbitrum-pools", "polygon-pools", "hyperliquid-spot",
    ],
    "dextools-score": [
        "lgns-dai-pool", "ailgns-dai-pool", "glgns-dai-pool", "eth-usdc-v3",
        "sol-usdc-raydium", "wbnb-usdt-pancake", "low-liq-slippage-trap",
    ],
    "coinglass-derivatives": [
        "btc-derivatives", "eth-derivatives", "sol-derivatives", "xrp-derivatives",
        "doge-derivatives", "bnb-derivatives", "sui-derivatives", "hype-derivatives",
    ],
    "tradingview-signals": [
        "rsi-divergence", "macd-crossover", "bollinger-squeeze", "pivot-points-intraday",
        "ema-200-trend", "vwap-institutional", "fibonacci-retracement",
    ],
    "artemis-chains": [
        "ethereum-fundamentals", "solana-fundamentals", "base-fundamentals", "arbitrum-fundamentals",
        "polygon-fundamentals", "bnb-chain-fundamentals", "tron-stablecoin-rail", "anubis-6714-fundamentals",
    ],
    "tokenterminal-revenue": [
        "tether-revenue", "circle-revenue", "uniswap-fees", "aave-revenue",
        "lido-revenue", "hyperliquid-revenue", "raydium-fees", "jito-mev-fees",
    ],
    "polymarket-odds": [
        "btc-price-targets", "eth-etf-staking", "fed-rate-cuts", "us-crypto-regulation",
        "sol-etf-odds", "stablecoin-marketcap", "kelly-sizing-guide",
    ],
    "cryptobubbles-heatmap": [
        "top-10-mega-caps", "top-50-majors", "defi-heatmap", "ai-agent-heatmap",
        "meme-volatility-map", "l2-rotation-map", "anubis-assets-map",
    ],
}

EXPECTED_ROUTES: dict[str, str] = {
    "coingecko-radar": "otc/lgns",
    "coinmarketcap-sentiment": "otc",
    "dexscreener-pools": "stocks",
    "dextools-score": "otc",
    "coinglass-derivatives": "perp",
    "tradingview-signals": "perp",
    "artemis-chains": "scan",
    "tokenterminal-revenue": "funds",
    "polymarket-odds": "topics",
    "cryptobubbles-heatmap": "stocks",
}


def validate(entities: list[dict]) -> None:
    assert len(entities) == 75, f"Expected 75 entities, got {len(entities)}"
    seen = set()
    by_prod: dict[str, list[str]] = {}
    for e in entities:
        key = (e["productSlug"], e["entitySlug"])
        assert key not in seen, f"Duplicate entity: {key}"
        seen.add(key)
        by_prod.setdefault(e["productSlug"], []).append(e["entitySlug"])
        exp_route = EXPECTED_ROUTES[e["productSlug"]]
        assert e["ctaRoute"] == exp_route, f"{key} bad ctaRoute {e['ctaRoute']} != {exp_route}"
        assert e["ctaUrl"] == f"https://ailgns.dev/?from=anubispulse#/{exp_route}", f"{key} bad ctaUrl {e['ctaUrl']}"
        assert len(e["metrics"]) == 4, f"{key} expected 4 metrics"
        assert len(e["radar"]) == 5, f"{key} expected 5 radar axes"
        for lang in ("zh", "en", "ko", "hi"):
            loc = e["locales"][lang]
            for fld in ("title", "shortTitle", "badge", "tagline", "directAnswer", "methodologyNote", "ctaLabel", "ctaNote"):
                assert isinstance(loc[fld], str) and len(loc[fld].strip()) >= 4, f"{key}.{lang}.{fld} too short"
            assert len(loc["keyTakeaways"]) == 3, f"{key}.{lang} expected 3 takeaways"
            assert 3 <= len(loc["faqs"]) <= 4, f"{key}.{lang} expected 3-4 faqs"
            for q, a in loc["faqs"]:
                assert len(q) >= 6 and len(a) >= 15, f"{key}.{lang} faq too short"

    for prod, slugs in EXPECTED.items():
        got = by_prod.get(prod, [])
        assert got == slugs, f"Mismatch for {prod}:\n expected={slugs}\n got={got}"


def main() -> int:
    part1 = build_part1()
    part2 = build_part2(start_index=len(part1) + 1)
    entities = part1 + part2
    validate(entities)

    payload = {
        "version": 1,
        "attribution_param": "from=anubispulse",
        "total_entities": len(entities),
        "total_localized_pages": len(entities) * 4,
        "entities": entities,
    }
    raw = json.dumps(payload, ensure_ascii=False, indent=2) + "\n"
    assert "browser.anubispace.org" not in raw, "Forbidden explorer link detected!"
    out_path = ROOT / "data" / "crypto_product_entities.json"
    out_path.write_text(raw, encoding="utf-8")
    print(f"[entities] OK: {len(entities)} entities ({len(entities)*4} 4-lang pages), {len(raw):,} bytes -> {out_path}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
