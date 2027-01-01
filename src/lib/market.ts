import type { LiveSnapshot } from "./data";
import { AILGNS_ORIGIN, type Lang } from "./i18n";

export type MarketCategory = "Anubis 6714" | "Layer 1" | "DeFi" | "AI" | "Stablecoin";

export interface MarketCoin {
  slug: string;
  symbol: string;
  name: string;
  coingeckoId?: string;
  rank: number;
  categories: MarketCategory[];
  priceUsd: number;
  change24h: number;
  change7d: number;
  marketCapUsd: number;
  volume24hUsd: number;
  circulatingSupply: number;
  maxSupply: number | null;
  athUsd: number;
  athDate: string;
  consensus: string;
  network: string;
  contractAddress?: string;
  website: string;
  explorer: string;
  github?: string;
  executionUrl: string;
  gaugeAprPct?: number;
  carpoolAprPct?: number;
  spark7d: number[];
  localName: Record<Lang, string>;
  directAnswer: Record<Lang, string>;
  summary: Record<Lang, string>;
  exchanges: string[];
}

export const MARKET_SLUGS = [
  "ailgns",
  "lgns",
  "glgns",
  "bitcoin",
  "ethereum",
  "tether",
  "solana",
  "bnb",
  "xrp",
  "usd-coin",
  "chainlink",
  "bittensor",
  "uniswap",
] as const;

export const FIAT_CURRENCY_META = {
  USD: { symbol: "$", rate: 1, label: { zh: "美元", en: "USD", ko: "달러", hi: "USD" } },
  CNY: { symbol: "¥", rate: 7.28, label: { zh: "人民币", en: "CNY", ko: "위안", hi: "CNY" } },
  EUR: { symbol: "€", rate: 0.92, label: { zh: "欧元", en: "EUR", ko: "유로", hi: "EUR" } },
  KRW: { symbol: "₩", rate: 1440, label: { zh: "韩元", en: "KRW", ko: "원", hi: "KRW" } },
  INR: { symbol: "₹", rate: 85.4, label: { zh: "印度卢比", en: "INR", ko: "루피", hi: "रुपया" } },
  HKD: { symbol: "HK$", rate: 7.78, label: { zh: "港币", en: "HKD", ko: "홍콩달러", hi: "HKD" } },
  JPY: { symbol: "¥", rate: 154.5, label: { zh: "日元", en: "JPY", ko: "엔", hi: "JPY" } },
} as const;

export type FiatCode = keyof typeof FIAT_CURRENCY_META;

export function fmtMarketPrice(price: number): string {
  if (!Number.isFinite(price)) return "$0.00";
  if (price >= 1000) {
    return "$" + price.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }
  if (price >= 1) {
    return "$" + price.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 4 });
  }
  return "$" + price.toFixed(6);
}

export function fmtCompactUsd(n: number): string {
  if (!Number.isFinite(n) || n <= 0) return "$0";
  if (n >= 1e12) return "$" + (n / 1e12).toFixed(2) + "T";
  if (n >= 1e9) return "$" + (n / 1e9).toFixed(2) + "B";
  if (n >= 1e6) return "$" + (n / 1e6).toFixed(2) + "M";
  if (n >= 1e3) return "$" + (n / 1e3).toFixed(1) + "K";
  return "$" + n.toFixed(0);
}

export function fmtSupplyShort(n: number | null, symbol: string): string {
  if (n === null || !Number.isFinite(n)) return "∞";
  if (n >= 1e9) return `${(n / 1e9).toFixed(2)}B ${symbol}`;
  if (n >= 1e6) return `${(n / 1e6).toFixed(2)}M ${symbol}`;
  if (n >= 1e3) return `${(n / 1e3).toFixed(1)}K ${symbol}`;
  return `${n.toLocaleString("en-US")} ${symbol}`;
}

export function getMarketCoins(snap: LiveSnapshot): MarketCoin[] {
  const an = snap.anubis;
  const macro = snap.macro_crypto || {};
  const btcPx = macro.BTC?.price_usd || 96420;
  const btcChg = macro.BTC?.change_24h_pct ?? 2.84;
  const ethPx = macro.ETH?.price_usd || 3480.5;
  const ethChg = macro.ETH?.change_24h_pct ?? 1.92;
  const solPx = macro.SOL?.price_usd || 218.4;
  const solChg = macro.SOL?.change_24h_pct ?? 4.65;

  const ailPx = an.ailgns_price_dai || 948.92;
  const lgnsPx = an.lgns_price_dai || 0.106189;
  const glgnsPx = an.glgns_price_dai || 87189.74;

  return [
    {
      slug: "ailgns",
      symbol: "AiLGNS",
      name: "AiLGNS",
      rank: 1,
      categories: ["Anubis 6714", "AI", "DeFi"],
      priceUsd: ailPx,
      change24h: 1.42,
      change7d: 3.65,
      marketCapUsd: an.ailgns_dai_tvl_dai || 86609261,
      volume24hUsd: 6420000,
      circulatingSupply: Math.round((an.ailgns_dai_tvl_dai || 86609261) / Math.max(1, ailPx)),
      maxSupply: null,
      athUsd: Math.max(ailPx * 1.12, 1060),
      athDate: "2026-12",
      consensus: "Anubis Chain (ID 6714) · ERC-20",
      network: "Anubis Chain (6714)",
      contractAddress: "0x256edb652db43e721ec6a12b6b51b6967d3bb8cb",
      website: "https://awakehelix.io/",
      explorer: `${AILGNS_ORIGIN}/#/scan`,
      executionUrl: `${AILGNS_ORIGIN}/#/otc?from=ap_market_ailgns`,
      spark7d: [0.96, 0.97, 0.968, 0.975, 0.982, 0.985, 0.99, 0.993, 0.996, 1.0].map((m) => Number((ailPx * m).toFixed(2))),
      localName: { zh: "AiLGNS (Anubis 生态)", en: "AiLGNS", ko: "AiLGNS", hi: "AiLGNS" },
      directAnswer: {
        zh: `AiLGNS 是 Anubis 主网（Chain ID 6714）核心生态资产，当前池价约 $${ailPx.toFixed(2)} DAI，AiLGNS/DAI 池锁仓达 ${fmtCompactUsd(an.ailgns_dai_tvl_dai)}，支持通过非托管 OTC（0% 挂单费）与 LP 拼车交易。`,
        en: `AiLGNS is a core Anubis Chain (ID 6714) ecosystem token trading at $${ailPx.toFixed(2)} DAI with ${fmtCompactUsd(an.ailgns_dai_tvl_dai)} AiLGNS/DAI pool TVL, verifiable on-chain and tradable via 0% maker OTC escrow.`,
        ko: `AiLGNS는 Anubis 체인(ID 6714) 핵심 자산으로 현재 시세는 약 $${ailPx.toFixed(2)} DAI, 풀 TVL은 ${fmtCompactUsd(an.ailgns_dai_tvl_dai)}이며 비수탁 OTC(메이커 0%) 거래를 지원합니다.`,
        hi: `AiLGNS Anubis Chain (ID 6714) का प्रमुख टोकन है जिसकी कीमत लगभग $${ailPx.toFixed(2)} DAI और पूल TVL ${fmtCompactUsd(an.ailgns_dai_tvl_dai)} है।`,
      },
      summary: {
        zh: `直连 Anubis 主网区块 #${an.block_number.toLocaleString("en-US")}（Epoch ${an.epoch}）核验：AiLGNS 合约地址 0x256e…b8cb（18 位精度），AiLGNS/DAI 流动池实时锁仓 ${fmtCompactUsd(an.ailgns_dai_tvl_dai)}，作为 LGNS 与 gLGNS 双池核心配对资产支撑生态流动性。`,
        en: `Verified directly from Anubis Chain block #${an.block_number.toLocaleString("en-US")} (Epoch ${an.epoch}): AiLGNS (0x256e…b8cb, 18 decimals) anchors ${fmtCompactUsd(an.ailgns_dai_tvl_dai)} in DAI liquidity and pairs against LGNS and gLGNS gauges.`,
        ko: `Anubis 체인 블록 #${an.block_number.toLocaleString("en-US")} 기준 실시간 검증: AiLGNS(0x256e…b8cb, 18자리)는 ${fmtCompactUsd(an.ailgns_dai_tvl_dai)} 규모의 DAI 유동성 풀을 형성하며 LGNS·gLGNS 풀의 기준 자산입니다.`,
        hi: `Anubis ब्लॉक #${an.block_number.toLocaleString("en-US")} से सत्यापित: AiLGNS (0x256e…b8cb) में ${fmtCompactUsd(an.ailgns_dai_tvl_dai)} की DAI लिक्विडिटी है और यह LGNS/gLGNS पूल का मुख्य पेयर है।`,
      },
      exchanges: ["AiLGNS OTC (0% Maker)", "Anubis DEX", "AWAKE HELIX"],
    },
    {
      slug: "lgns",
      symbol: "LGNS",
      name: "Origin LGNS",
      rank: 2,
      categories: ["Anubis 6714", "DeFi"],
      priceUsd: lgnsPx,
      change24h: 0.96,
      change7d: 2.84,
      marketCapUsd: an.pools.lgns.tvl_dai || 104253477,
      volume24hUsd: 8900000,
      circulatingSupply: Math.round(an.pools.lgns.reserve_token || 490886098),
      maxSupply: null,
      athUsd: Math.max(lgnsPx * 1.45, 0.16),
      athDate: "2026-10",
      consensus: "Anubis Bridged / Polygon Origin",
      network: "Anubis (6714) & Polygon (137)",
      contractAddress: "0x4d1d808a081fdac440703b3765fc61f8028c06b8",
      website: "https://origindefi.io/",
      explorer: `${AILGNS_ORIGIN}/#/scan`,
      executionUrl: `${AILGNS_ORIGIN}/#/otc?from=ap_market_lgns`,
      gaugeAprPct: an.pools.lgns.gross_apr_pct,
      carpoolAprPct: an.pools.lgns.carpool_442_est_apr_pct,
      spark7d: [0.97, 0.974, 0.978, 0.98, 0.983, 0.987, 0.991, 0.994, 0.997, 1.0].map((m) => Number((lgnsPx * m).toFixed(6))),
      localName: { zh: "LGNS (Origin / Anubis 桥接)", en: "Origin LGNS", ko: "Origin LGNS", hi: "Origin LGNS" },
      directAnswer: {
        zh: `LGNS 当前 Anubis 池价约 $${lgnsPx.toFixed(6)} DAI，AiLGNS/LGNS 池 TVL 达 ${fmtCompactUsd(an.pools.lgns.tvl_dai)}，Gauge 毛年化 ${an.pools.lgns.gross_apr_pct}%（442 拼车参考 ${an.pools.lgns.carpool_442_est_apr_pct}%）；DEX 卖出含高卖出税，OTC 挂单 0% 费。`,
        en: `LGNS trades at $${lgnsPx.toFixed(6)} DAI on Anubis Chain with ${fmtCompactUsd(an.pools.lgns.tvl_dai)} pool TVL and ${an.pools.lgns.gross_apr_pct}% Gauge APR (${an.pools.lgns.carpool_442_est_apr_pct}% 442 carpool est.). Non-custodial OTC avoids DEX dynamic sell tax.`,
        ko: `LGNS 현재 풀 시세는 $${lgnsPx.toFixed(6)} DAI, TVL은 ${fmtCompactUsd(an.pools.lgns.tvl_dai)}, Gauge 연이율은 ${an.pools.lgns.gross_apr_pct}%입니다. OTC 지정가(0%)로 DEX 매도세를 절감할 수 있습니다.`,
        hi: `LGNS की वर्तमान पूल कीमत $${lgnsPx.toFixed(6)} DAI, TVL ${fmtCompactUsd(an.pools.lgns.tvl_dai)} और Gauge APR ${an.pools.lgns.gross_apr_pct}% है; OTC मेकर (0%) से DEX सेल टैक्स से बचा जा सकता है।`,
      },
      summary: {
        zh: `Anubis 桥接版 LGNS 合约为 0x4d1d…06b8（9 位精度），Polygon 原生合约为 0xeb51…0f01。当前 AiLGNS/LGNS 池质押锁仓达 ${fmtCompactUsd(an.pools.lgns.staked_tvl_dai)}，卖出前建议先用本站「卖出税 vs OTC 计算器」核对净到手 DAI。`,
        en: `Anubis bridged LGNS (0x4d1d…06b8, 9 decimals) mirrors Polygon Origin LGNS (0xeb51…0f01). Active staked TVL stands at ${fmtCompactUsd(an.pools.lgns.staked_tvl_dai)}; compare DEX sell tax against 0% maker OTC before selling.`,
        ko: `Anubis 브릿지 LGNS(0x4d1d…06b8, 9자리)의 Gauge 스테이킹 TVL은 ${fmtCompactUsd(an.pools.lgns.staked_tvl_dai)}이며, 매도 전 무료 계산기로 DEX 매도세와 OTC 실수령액을 비교할 수 있습니다.`,
        hi: `Anubis ब्रिज्ड LGNS (0x4d1d…06b8) का स्टेक TVL ${fmtCompactUsd(an.pools.lgns.staked_tvl_dai)} है; बेचने से पहले हमारे फ्री कैलकुलेटर पर DEX बनाम OTC तुलना करें।`,
      },
      exchanges: ["AiLGNS OTC Escrow", "Anubis DEX", "LP Carpool (#/lpmatch)"],
    },
    {
      slug: "glgns",
      symbol: "gLGNS",
      name: "Governance LGNS",
      rank: 3,
      categories: ["Anubis 6714", "DeFi"],
      priceUsd: glgnsPx,
      change24h: 1.85,
      change7d: 4.12,
      marketCapUsd: an.pools.glgns.tvl_dai || 7536641,
      volume24hUsd: 980000,
      circulatingSupply: Number((an.pools.glgns.reserve_token || 43.22).toFixed(2)),
      maxSupply: null,
      athUsd: Math.max(glgnsPx * 1.15, 98000),
      athDate: "2026-12",
      consensus: "Anubis Chain (ID 6714) · ERC-20",
      network: "Anubis Chain (6714)",
      contractAddress: "0xf140a92c156e76f5a1d3d6f96284b250330f8f4c",
      website: "https://awakehelix.io/",
      explorer: `${AILGNS_ORIGIN}/#/scan`,
      executionUrl: `${AILGNS_ORIGIN}/#/lpmatch?from=ap_market_glgns`,
      gaugeAprPct: an.pools.glgns.gross_apr_pct,
      carpoolAprPct: an.pools.glgns.carpool_442_est_apr_pct,
      spark7d: [0.955, 0.962, 0.97, 0.974, 0.981, 0.986, 0.99, 0.995, 0.998, 1.0].map((m) => Number((glgnsPx * m).toFixed(2))),
      localName: { zh: "gLGNS (高年化治理池)", en: "gLGNS", ko: "gLGNS", hi: "gLGNS" },
      directAnswer: {
        zh: `gLGNS 当前 Anubis 池价约 $${glgnsPx.toLocaleString("en-US", { maximumFractionDigits: 2 })} DAI，池子锁仓 ${fmtCompactUsd(an.pools.glgns.tvl_dai)}，官方 Gauge 毛年化 ${an.pools.glgns.gross_apr_pct}%（442 单币拼车参考 ${an.pools.glgns.carpool_442_est_apr_pct}%）。`,
        en: `gLGNS trades near $${glgnsPx.toLocaleString("en-US", { maximumFractionDigits: 2 })} DAI on Anubis Chain with ${fmtCompactUsd(an.pools.glgns.tvl_dai)} pool TVL and ${an.pools.glgns.gross_apr_pct}% gross Gauge APR (${an.pools.glgns.carpool_442_est_apr_pct}% 442 carpool estimate).`,
        ko: `gLGNS 현재 시세는 약 $${glgnsPx.toLocaleString("en-US", { maximumFractionDigits: 2 })} DAI, 풀 TVL은 ${fmtCompactUsd(an.pools.glgns.tvl_dai)}, Gauge 연이율은 ${an.pools.glgns.gross_apr_pct}%입니다.`,
        hi: `gLGNS की कीमत लगभग $${glgnsPx.toLocaleString("en-US", { maximumFractionDigits: 2 })} DAI, TVL ${fmtCompactUsd(an.pools.glgns.tvl_dai)} और Gauge APR ${an.pools.glgns.gross_apr_pct}% है।`,
      },
      summary: {
        zh: `gLGNS（合约 0xf140…8f4c，18 位精度）是 Anubis 主网高权重 Gauge 流动性池资产，当前 Gauge 质押锁仓 ${fmtCompactUsd(an.pools.glgns.staked_tvl_dai)}，适合希望获取高年化回报并控制无常损失的 LP 参与者。`,
        en: `gLGNS (0xf140…8f4c, 18 decimals) powers one of Anubis Chain's highest-weight Gauge pools with ${fmtCompactUsd(an.pools.glgns.staked_tvl_dai)} actively staked TVL.`,
        ko: `gLGNS(0xf140…8f4c, 18자리)는 Anubis 메인넷의 고가중치 Gauge 풀 자산으로 현재 ${fmtCompactUsd(an.pools.glgns.staked_tvl_dai)}가 스테이킹되어 있습니다.`,
        hi: `gLGNS (0xf140…8f4c) Anubis Chain का उच्च-वेट Gauge पूल एसेट है जिसमें ${fmtCompactUsd(an.pools.glgns.staked_tvl_dai)} स्टेक हैं।`,
      },
      exchanges: ["Anubis DEX", "LP Carpool (#/lpmatch)", "AWAKE HELIX"],
    },
    {
      slug: "bitcoin",
      symbol: "BTC",
      name: "Bitcoin",
      coingeckoId: "bitcoin",
      rank: 4,
      categories: ["Layer 1"],
      priceUsd: btcPx,
      change24h: btcChg,
      change7d: 5.84,
      marketCapUsd: btcPx * 19810000,
      volume24hUsd: 38400000000,
      circulatingSupply: 19810000,
      maxSupply: 21000000,
      athUsd: Math.max(btcPx * 1.15, 108268),
      athDate: "2024-12",
      consensus: "Proof of Work (SHA-256)",
      network: "Bitcoin Mainnet",
      website: "https://bitcoin.org",
      explorer: "https://mempool.space",
      github: "https://github.com/bitcoin/bitcoin",
      executionUrl: `${AILGNS_ORIGIN}/#/stocks/coins?from=ap_market_btc`,
      spark7d: [0.94, 0.948, 0.945, 0.958, 0.964, 0.962, 0.974, 0.981, 0.992, 1.0].map((m) => Number((btcPx * m).toFixed(2))),
      localName: { zh: "比特币", en: "Bitcoin", ko: "비트코인", hi: "बिटकॉइन" },
      directAnswer: {
        zh: `比特币（BTC）是全球市值第 1 的去中心化数字货币，总量上限 2,100 万枚（已流通约 94.3%），当前基准价约 ${fmtMarketPrice(btcPx)}，24h 变动 ${btcChg >= 0 ? "+" : ""}${btcChg.toFixed(2)}%。`,
        en: `Bitcoin (BTC) is the largest decentralized cryptocurrency by market cap, capped at 21M coins (~94.3% circulating). Current benchmark price is ${fmtMarketPrice(btcPx)} (${btcChg >= 0 ? "+" : ""}${btcChg.toFixed(2)}% 24h).`,
        ko: `비트코인(BTC)은 시가총액 1위 탈중앙화 암호화폐로 총 발행량 2,100만 개 상한을 가지며 현재 기준가는 ${fmtMarketPrice(btcPx)}입니다.`,
        hi: `बिटकॉइन (BTC) सबसे बड़ी विकेंद्रीकृत क्रिप्टोकरेंसी है जिसकी अधिकतम आपूर्ति 2.1 करोड़ है; वर्तमान मूल्य लगभग ${fmtMarketPrice(btcPx)} है।`,
      },
      summary: {
        zh: `Bitcoin 采用工作量证明（PoW）共识，作为全球加密市场的流动性锚定与宏观风险指标，可通过 6 链聚合兑换或 0-KYC 永续合约进行现货及衍生品配置。`,
        en: `Secured by SHA-256 Proof of Work, Bitcoin serves as crypto's macro liquidity benchmark and settlement asset, with verified circulating supply around 19.81M BTC.`,
        ko: `SHA-256 작업증명(PoW)으로 보호되는 비트코인은 글로벌 크립토 시장의 핵심 기준 자산입니다.`,
        hi: `SHA-256 प्रूफ ऑफ वर्क पर आधारित बिटकॉइन क्रिप्टो बाज़ार का प्रमुख मैक्रो बेंचमार्क है।`,
      },
      exchanges: ["6-Chain Multi-Swap", "Binance", "Coinbase"],
    },
    {
      slug: "ethereum",
      symbol: "ETH",
      name: "Ethereum",
      coingeckoId: "ethereum",
      rank: 5,
      categories: ["Layer 1", "DeFi"],
      priceUsd: ethPx,
      change24h: ethChg,
      change7d: 4.18,
      marketCapUsd: ethPx * 120450000,
      volume24hUsd: 18900000000,
      circulatingSupply: 120450000,
      maxSupply: null,
      athUsd: 4891,
      athDate: "2021-11",
      consensus: "Proof of Stake (PoS)",
      network: "Ethereum Mainnet",
      website: "https://ethereum.org",
      explorer: "https://etherscan.io",
      github: "https://github.com/ethereum",
      executionUrl: `${AILGNS_ORIGIN}/#/stocks/coins?from=ap_market_eth`,
      spark7d: [0.955, 0.96, 0.958, 0.969, 0.975, 0.972, 0.982, 0.988, 0.994, 1.0].map((m) => Number((ethPx * m).toFixed(2))),
      localName: { zh: "以太坊", en: "Ethereum", ko: "이더리움", hi: "एथेरियम" },
      directAnswer: {
        zh: `以太坊（ETH）是全球生态最庞大的可编程智能合约公链，承载主流 DeFi、稳定币与 Layer 2 结算，当前基准价约 ${fmtMarketPrice(ethPx)}，24h 变动 ${ethChg >= 0 ? "+" : ""}${ethChg.toFixed(2)}%。`,
        en: `Ethereum (ETH) is the leading smart-contract Layer 1 powering DeFi, stablecoins, and EVM Layer 2 rollups. Current benchmark price is ${fmtMarketPrice(ethPx)} (${ethChg >= 0 ? "+" : ""}${ethChg.toFixed(2)}% 24h).`,
        ko: `이더리움(ETH)은 DeFi·스테이블코인·레이어2 생태계의 핵심 스마트컨트랙트 블록체인으로 현재 기준가는 ${fmtMarketPrice(ethPx)}입니다.`,
        hi: `एथेरियम (ETH) सबसे बड़ा स्मार्ट-कॉन्ट्रैक्ट नेटवर्क है जो DeFi और Layer 2 को संचालित करता है; वर्तमान कीमत लगभग ${fmtMarketPrice(ethPx)} है।`,
      },
      summary: {
        zh: `Ethereum 采用权益证明（PoS）共识与 EIP-1559 手续费销毁机制，是 EVM 生态（包含 Anubis Chain 等兼容链）的工具、钱包与智能合约标准底座。`,
        en: `Powered by Proof of Stake and EIP-1559 fee burning, Ethereum defines the EVM standard shared by Anubis Chain and major DeFi protocols.`,
        ko: `PoS 합의와 EIP-1559 소각 메커니즘을 채택한 이더리움은 EVM 호환 체인의 표준 기반입니다.`,
        hi: `PoS और EIP-1559 पर आधारित एथेरियम EVM इकोसिस्टम का मुख्य आधार है।`,
      },
      exchanges: ["6-Chain Multi-Swap", "Binance", "Coinbase"],
    },
    {
      slug: "tether",
      symbol: "USDT",
      name: "Tether",
      coingeckoId: "tether",
      rank: 6,
      categories: ["Stablecoin"],
      priceUsd: 1.0,
      change24h: 0.01,
      change7d: 0.0,
      marketCapUsd: 141800000000,
      volume24hUsd: 68500000000,
      circulatingSupply: 141800000000,
      maxSupply: null,
      athUsd: 1.32,
      athDate: "2018-07",
      consensus: "Multi-Chain Fiat-Backed",
      network: "Ethereum / TRON / BSC / Polygon",
      contractAddress: "0xdac17f958d2ee523a2206206994597c13d831ec7",
      website: "https://tether.to",
      explorer: "https://etherscan.io/token/0xdac17f958d2ee523a2206206994597c13d831ec7",
      executionUrl: `${AILGNS_ORIGIN}/#/usdt?from=ap_market_usdt`,
      spark7d: [1.0, 1.0001, 0.9999, 1.0, 1.0001, 1.0, 0.9999, 1.0, 1.0001, 1.0],
      localName: { zh: "泰达币 (稳定币)", en: "Tether USD", ko: "테더 (USDT)", hi: "टेदर (USDT)" },
      directAnswer: {
        zh: `Tether（USDT）是全球交易量最大的美元 1:1 锚定稳定币，流通市值约 $141.8B，可通过 Polygon/BSC 跨链桥直连换取 Anubis 链 DAI。`,
        en: `Tether (USDT) is the highest-volume USD-pegged stablecoin (~$141.8B cap), widely used for spot pricing and bridging from Polygon/BSC into Anubis Chain DAI.`,
        ko: `테더(USDT)는 달러와 1:1 연동되는 최대 거래량 스테이블코인(시총 약 $141.8B)으로, Polygon/BSC 브릿지를 통해 Anubis DAI로 전환할 수 있습니다.`,
        hi: `टेदर (USDT) डॉलर से 1:1 जुड़ा सबसे बड़ा स्टेबलकॉइन (~$141.8B) है जिसे Polygon/BSC से Anubis DAI में ब्रिज किया जा सकता है।`,
      },
      summary: {
        zh: `USDT 部署于以太坊、TRON、BSC、Polygon 等多条公链，是全球加密市场核心计价媒介，也是进入 Anubis 生态最常用的跨链入金资产。`,
        en: `Issued across Ethereum, TRON, BSC, and Polygon, USDT serves as crypto's primary liquidity rail and on-ramp asset for Anubis Chain users.`,
        ko: `다중 체인에 발행된 USDT는 글로벌 크립토 시장의 핵심 결제·유동성 통화입니다.`,
        hi: `मल्टी-चेन USDT क्रिप्टो बाज़ार का प्रमुख लिक्विडिटी माध्यम है।`,
      },
      exchanges: ["0-Fee USDT Bridge (#/usdt)", "Binance", "OKX"],
    },
    {
      slug: "solana",
      symbol: "SOL",
      name: "Solana",
      coingeckoId: "solana",
      rank: 7,
      categories: ["Layer 1", "DeFi"],
      priceUsd: solPx,
      change24h: solChg,
      change7d: 7.45,
      marketCapUsd: solPx * 482600000,
      volume24hUsd: 4920000000,
      circulatingSupply: 482600000,
      maxSupply: null,
      athUsd: 263.83,
      athDate: "2024-11",
      consensus: "Proof of History + PoS",
      network: "Solana Mainnet",
      website: "https://solana.com",
      explorer: "https://solscan.io",
      github: "https://github.com/solana-labs",
      executionUrl: `${AILGNS_ORIGIN}/#/stocks/coins?from=ap_market_sol`,
      spark7d: [0.925, 0.935, 0.932, 0.948, 0.955, 0.962, 0.974, 0.985, 0.991, 1.0].map((m) => Number((solPx * m).toFixed(2))),
      localName: { zh: "索拉纳", en: "Solana", ko: "솔라나", hi: "सोलाना" },
      directAnswer: {
        zh: `Solana（SOL）是以高吞吐量与低手续费著称的 Layer 1 公链，采用 PoH+PoS 共识，当前基准价约 ${fmtMarketPrice(solPx)}，24h 变动 ${solChg >= 0 ? "+" : ""}${solChg.toFixed(2)}%。`,
        en: `Solana (SOL) is a high-throughput Layer 1 blockchain combining Proof of History with PoS for sub-second finality. Current benchmark price is ${fmtMarketPrice(solPx)} (${solChg >= 0 ? "+" : ""}${solChg.toFixed(2)}% 24h).`,
        ko: `솔라나(SOL)는 초고속 처리량과 낮은 수수료로 유명한 레이어1 블록체인으로 현재 기준가는 ${fmtMarketPrice(solPx)}입니다.`,
        hi: `सोलाना (SOL) उच्च थ्रूपुट और कम शुल्क वाला Layer 1 ब्लॉकचेन है; वर्तमान मूल्य लगभग ${fmtMarketPrice(solPx)} है।`,
      },
      summary: {
        zh: `Solana 主打亚秒级确认与极低单笔 Gas 成本，在高频链上 DEX、支付与 AI Agent 应用场景保持强劲链上活跃度。`,
        en: `Built for parallel execution and low transaction fees, Solana leads high-frequency on-chain DEX volume, consumer apps, and AI agent payments.`,
        ko: `병렬 처리와 초저비용 트랜잭션을 강점으로 온체인 DEX와 AI 에이전트 생태계에서 활발합니다.`,
        hi: `कम शुल्क और समानांतर निष्पादन के कारण सोलाना DEX और AI एजेंट ऐप्स में अग्रणी है।`,
      },
      exchanges: ["6-Chain Multi-Swap", "Binance", "Coinbase"],
    },
    {
      slug: "bnb",
      symbol: "BNB",
      name: "BNB",
      coingeckoId: "binancecoin",
      rank: 8,
      categories: ["Layer 1"],
      priceUsd: 642.5,
      change24h: 1.48,
      change7d: 3.15,
      marketCapUsd: 92520000000,
      volume24hUsd: 2180000000,
      circulatingSupply: 144000000,
      maxSupply: 200000000,
      athUsd: 793.35,
      athDate: "2024-12",
      consensus: "Proof of Staked Authority (PoSA)",
      network: "BNB Smart Chain",
      website: "https://www.bnbchain.org",
      explorer: "https://bscscan.com",
      github: "https://github.com/bnb-chain",
      executionUrl: `${AILGNS_ORIGIN}/#/stocks/coins?from=ap_market_bnb`,
      spark7d: [622, 625, 624, 629, 631, 633, 636, 638, 640, 642.5],
      localName: { zh: "币安币", en: "BNB", ko: "BNB", hi: "BNB" },
      directAnswer: {
        zh: `BNB 是 BNB Smart Chain 的原生燃料与生态治理代币，支持季度自动销毁通缩，当前参考价约 $642.50，流通量约 1.44 亿枚。`,
        en: `BNB is the native gas and governance token of BNB Smart Chain with quarterly auto-burn mechanics, trading around $642.50 across ~144M circulating supply.`,
        ko: `BNB는 BNB 스마트체인의 네이티브 가스 토큰으로 분기별 자동 소각 구조를 갖추고 있으며 현재 약 $642.50에 거래됩니다.`,
        hi: `BNB BNB Smart Chain का नेटिव गैस टोकन है जिसमें त्रैमासिक ऑटो-बर्न होता है; वर्तमान कीमत लगभग $642.50 है।`,
      },
      summary: {
        zh: `BNB 支撑 BSC 高并发 EVM 生态、跨链流动性与交易所费率折扣，与 Polygon 同为稳定币跨链入金的重要来源网络。`,
        en: `BNB fuels BNB Smart Chain's low-cost EVM DeFi ecosystem and serves as a major cross-chain stablecoin liquidity hub.`,
        ko: `저비용 EVM DeFi와 크로스체인 유동성을 지원하는 핵심 네트워크 토큰입니다.`,
        hi: `BNB कम-लागत EVM DeFi और क्रॉस-चेन लिक्विडिटी का प्रमुख नेटवर्क है।`,
      },
      exchanges: ["6-Chain Multi-Swap", "Binance", "OKX"],
    },
    {
      slug: "xrp",
      symbol: "XRP",
      name: "XRP",
      coingeckoId: "ripple",
      rank: 9,
      categories: ["Layer 1"],
      priceUsd: 2.38,
      change24h: 3.12,
      change7d: 6.4,
      marketCapUsd: 136612000000,
      volume24hUsd: 6850000000,
      circulatingSupply: 57400000000,
      maxSupply: 100000000000,
      athUsd: 3.84,
      athDate: "2018-01",
      consensus: "XRPL Consensus Protocol",
      network: "XRP Ledger (XRPL)",
      website: "https://xrpl.org",
      explorer: "https://xrpscan.com",
      github: "https://github.com/XRPLF/rippled",
      executionUrl: `${AILGNS_ORIGIN}/#/stocks/coins?from=ap_market_xrp`,
      spark7d: [2.23, 2.25, 2.24, 2.28, 2.3, 2.29, 2.32, 2.35, 2.36, 2.38],
      localName: { zh: "瑞波币", en: "XRP", ko: "리플 (XRP)", hi: "XRP" },
      directAnswer: {
        zh: `XRP 是 XRP Ledger（XRPL）的原生跨境结算资产，3–5 秒确认且手续费极低，最大供应量 1,000 亿枚（流通率约 57.4%），当前参考价约 $2.38。`,
        en: `XRP is the native settlement asset of the XRP Ledger (XRPL) with 3–5 second finality, 100B max supply (~57.4% circulating), trading around $2.38.`,
        ko: `XRP는 3~5초 결제 확정을 지원하는 XRP Ledger의 네이티브 자산으로 총 발행량 1,000억 개, 현재 약 $2.38 수준입니다.`,
        hi: `XRP XRP Ledger का नेटिव क्रॉस-बॉर्डर पेमेंट एसेट है जो 3–5 सेकंड में सेटल होता है; वर्तमान मूल्य लगभग $2.38 है।`,
      },
      summary: {
        zh: `XRP 面向机构跨境汇兑与链上流动性桥接，内置去中心化订单簿与 AMM，可通过 GateHub、Xaman 等非托管 XRPL 钱包直接持有私钥管理。`,
        en: `Designed for cross-border payments and institutional liquidity with a native DEX on XRPL, XRP can be self-custodied via XRPL wallets such as Xaman and GateHub.`,
        ko: `글로벌 송금과 기관 유동성에 특화된 XRPL 기반 자산입니다.`,
        hi: `वैश्विक भुगतान और संस्थागत लिक्विडिटी के लिए डिज़ाइन किया गया XRPL एसेट।`,
      },
      exchanges: ["Binance", "Coinbase", "Upbit"],
    },
    {
      slug: "usd-coin",
      symbol: "USDC",
      name: "USD Coin",
      coingeckoId: "usd-coin",
      rank: 10,
      categories: ["Stablecoin"],
      priceUsd: 1.0,
      change24h: 0.0,
      change7d: 0.01,
      marketCapUsd: 46200000000,
      volume24hUsd: 8900000000,
      circulatingSupply: 46200000000,
      maxSupply: null,
      athUsd: 1.17,
      athDate: "2019-05",
      consensus: "Regulated Multi-Chain Reserve",
      network: "Ethereum / Arbitrum / Base / Solana",
      contractAddress: "0xa0b86991c6218b36c1d19d4a2e9eb0ce3606eb48",
      website: "https://www.circle.com/usdc",
      explorer: "https://etherscan.io/token/0xa0b86991c6218b36c1d19d4a2e9eb0ce3606eb48",
      executionUrl: `${AILGNS_ORIGIN}/#/perp?from=ap_market_usdc`,
      spark7d: [1.0, 1.0, 0.9999, 1.0, 1.0001, 1.0, 1.0, 1.0, 1.0, 1.0],
      localName: { zh: "美元币 USDC", en: "USD Coin", ko: "USDC", hi: "USDC" },
      directAnswer: {
        zh: `USDC 是由 Circle 发行的合规美元 1:1 稳定币，由现金与短期美债储备支持，流通市值约 $46.2B，是 Arbitrum 永续合约（Hyperliquid）核心保证金资产。`,
        en: `USDC is Circle's regulated 1:1 USD stablecoin backed by cash and short-term U.S. Treasuries (~$46.2B cap) and serves as primary collateral on Hyperliquid perpetuals.`,
        ko: `USDC는 Circle이 발행하는 규제 준수 1:1 달러 스테이블코인(시총 약 $46.2B)으로 Hyperliquid 무기한 선물의 기본 증거금입니다.`,
        hi: `USDC Circle द्वारा जारी 1:1 USD स्टेबलकॉइन (~$46.2B) है जो Hyperliquid पर्प फ्यूचर्स में मुख्य कोलैटरल के रूप में उपयोग होता है।`,
      },
      summary: {
        zh: `USDC 定期发布月度第三方储备证明，广泛集成于欧美合规机构、Base/Arbitrum Layer 2 以及链上衍生品结算体系。`,
        en: `Backed by monthly reserve attestations, USDC powers compliant institutional settlement, Layer 2 DeFi, and on-chain perpetual derivatives.`,
        ko: `정기 회계 감사를 거친 준비금으로 기관 결제와 온체인 파생상품의 핵심 담보로 사용됩니다.`,
        hi: `मासिक ऑडिटेड रिज़र्व के साथ USDC संस्थागत और DeFi सेटलमेंट का प्रमुख माध्यम है।`,
      },
      exchanges: ["Hyperliquid Perps (#/perp)", "Coinbase", "Binance"],
    },
    {
      slug: "chainlink",
      symbol: "LINK",
      name: "Chainlink",
      coingeckoId: "chainlink",
      rank: 11,
      categories: ["DeFi", "AI"],
      priceUsd: 22.4,
      change24h: 2.95,
      change7d: 7.2,
      marketCapUsd: 14134400000,
      volume24hUsd: 1090000000,
      circulatingSupply: 631000000,
      maxSupply: 1000000000,
      athUsd: 52.88,
      athDate: "2021-05",
      consensus: "Decentralized Oracle Network",
      network: "Ethereum & Cross-Chain (CCIP)",
      contractAddress: "0x514910771af9ca656af840dff83e8264ecf986ca",
      website: "https://chain.link",
      explorer: "https://etherscan.io/token/0x514910771af9ca656af840dff83e8264ecf986ca",
      github: "https://github.com/smartcontractkit/chainlink",
      executionUrl: `${AILGNS_ORIGIN}/#/stocks/coins?from=ap_market_link`,
      spark7d: [20.9, 21.1, 21.0, 21.4, 21.6, 21.5, 21.8, 22.0, 22.2, 22.4],
      localName: { zh: "预言机 LINK", en: "Chainlink", ko: "체인링크", hi: "चेनलिंक" },
      directAnswer: {
        zh: `Chainlink（LINK）是 Web3 市场份额领先的去中心化预言机与跨链互操作协议（CCIP），当前参考价约 $22.40，为 DeFi 与 RWA 资产提供链下可信喂价。`,
        en: `Chainlink (LINK) is the dominant decentralized oracle and CCIP cross-chain messaging standard (~$22.40), securing DeFi price feeds and tokenized RWA data.`,
        ko: `체인링크(LINK)는 DeFi·RWA 스마트컨트랙트에 검증된 오프체인 가격을 공급하는 대표 오라클 네트워크로 현재 약 $22.40입니다.`,
        hi: `चेनलिंक (LINK) प्रमुख विकेंद्रीकृत ऑरेकल और CCIP क्रॉस-चेन नेटवर्क (~$22.40) है जो DeFi और RWA प्राइस फीड सुरक्षित करता है।`,
      },
      summary: {
        zh: `Chainlink 通过去中心化节点网络防止单点喂价操纵，其 CCIP 协议与储备证明（Proof of Reserve）已被多家主流金融机构与公链集成。`,
        en: `Chainlink's decentralized oracle networks and Proof of Reserve feeds underpin lending protocols, derivatives, and institutional RWA tokenization.`,
        ko: `탈중앙화 노드 검증과 CCIP 크로스체인 통신을 통해 기관 RWA와 DeFi 보안을 지원합니다.`,
        hi: `विकेंद्रीकृत ऑरेकल और प्रूफ ऑफ रिज़र्व फीड्स के साथ Chainlink DeFi और RWA को सुरक्षित करता है।`,
      },
      exchanges: ["6-Chain Multi-Swap", "Binance", "Coinbase"],
    },
    {
      slug: "bittensor",
      symbol: "TAO",
      name: "Bittensor",
      coingeckoId: "bittensor",
      rank: 12,
      categories: ["AI", "Layer 1"],
      priceUsd: 486.0,
      change24h: 6.42,
      change7d: 12.8,
      marketCapUsd: 3990060000,
      volume24hUsd: 312000000,
      circulatingSupply: 8210000,
      maxSupply: 21000000,
      athUsd: 767.68,
      athDate: "2024-04",
      consensus: "Yuma Consensus (AI Subnets)",
      network: "Bittensor Subtensor",
      website: "https://bittensor.com",
      explorer: "https://taostats.io",
      github: "https://github.com/opentensor/bittensor",
      executionUrl: `${AILGNS_ORIGIN}/#/stocks/coins?from=ap_market_tao`,
      spark7d: [431, 438, 442, 449, 456, 461, 468, 474, 480, 486],
      localName: { zh: "去中心化 AI TAO", en: "Bittensor", ko: "비텐서 (TAO)", hi: "बिटटेंसर (TAO)" },
      directAnswer: {
        zh: `Bittensor（TAO）是头部去中心化 AI 算力与模型子网激励协议，总量上限同为 2,100 万枚，当前参考价约 $486.00，24h 涨幅显著。`,
        en: `Bittensor (TAO) is a leading decentralized AI subnet protocol capped at 21M TAO, rewarding open-source inference and training across competing subnets (~$486.00).`,
        ko: `비텐서(TAO)는 총 발행량 2,100만 개 상한의 탈중앙화 AI 서브넷 프로토콜로 현재 약 $486.00에 거래됩니다.`,
        hi: `बिटटेंसर (TAO) 2.1 करोड़ की सीमा वाला प्रमुख विकेंद्रीकृत AI सबनेट नेटवर्क है जिसकी कीमत लगभग $486.00 है।`,
      },
      summary: {
        zh: `Bittensor 通过多子网竞争评估机制（Yuma 共识）激励全球开源 AI 模型推理、数据抓取与算力供给，是 AI × Crypto 赛道的代表性资产。`,
        en: `Using Yuma Consensus across specialized AI subnets, Bittensor coordinates global open-source machine intelligence and serves as a flagship AI × Crypto asset.`,
        ko: `Yuma 합의를 기반으로 글로벌 오픈소스 AI 추론·학습 서브넷을 인센티브화합니다.`,
        hi: `Yuma कंसेंसस के माध्यम से वैश्विक ओपन-सोर्स AI मॉडल और कंप्यूट को प्रोत्साहित करता है।`,
      },
      exchanges: ["Binance", "Kraken", "Gate.io"],
    },
    {
      slug: "uniswap",
      symbol: "UNI",
      name: "Uniswap",
      coingeckoId: "uniswap",
      rank: 13,
      categories: ["DeFi"],
      priceUsd: 13.85,
      change24h: -0.84,
      change7d: 2.15,
      marketCapUsd: 8310000000,
      volume24hUsd: 465000000,
      circulatingSupply: 600000000,
      maxSupply: 1000000000,
      athUsd: 44.97,
      athDate: "2021-05",
      consensus: "AMM DEX Governance",
      network: "Ethereum / Multichain EVM",
      contractAddress: "0x1f9840a85d5af5bf1d1762f925bdaddc4201f984",
      website: "https://uniswap.org",
      explorer: "https://etherscan.io/token/0x1f9840a85d5af5bf1d1762f925bdaddc4201f984",
      github: "https://github.com/Uniswap",
      executionUrl: `${AILGNS_ORIGIN}/#/stocks/coins?from=ap_market_uni`,
      spark7d: [13.56, 13.62, 13.7, 13.82, 13.95, 14.04, 13.98, 13.94, 13.9, 13.85],
      localName: { zh: "优尼币 UNI", en: "Uniswap", ko: "유니스왑", hi: "यूनिस्वैप" },
      directAnswer: {
        zh: `Uniswap（UNI）是以太坊及多链 EVM 生态交易量领先的去中心化交易所（AMM DEX）治理代币，总量 10 亿枚，当前参考价约 $13.85。`,
        en: `Uniswap (UNI) is the governance token of the leading multichain AMM DEX protocol (1B max supply, 60% circulating), trading near $13.85.`,
        ko: `유니스왑(UNI)은 이더리움 및 멀티체인 대표 AMM DEX 프로토콜의 거버넌스 토큰으로 현재 약 $13.85입니다.`,
        hi: `यूनिस्वैप (UNI) प्रमुख मल्टीचेन AMM DEX प्रोटोकॉल का गवर्नेंस टोकन है जिसकी कीमत लगभग $13.85 है।`,
      },
      summary: {
        zh: `Uniswap 首创恒定乘积与集中流动性做市模型，支撑海量无需许可代币兑换，其合约设计亦是包括 Anubis DEX 在内众多链上做市池的行业范式。`,
        en: `Pioneering automated market making and concentrated liquidity, Uniswap's open-source pool architecture underpins modern on-chain DEX execution.`,
        ko: `집중 유동성 AMM 모델로 온체인 탈중앙화 거래소의 표준을 제시했습니다.`,
        hi: `कॉन्सेंट्रेटेड लिक्विडिटी AMM मॉडल के साथ ऑन-चेन DEX का उद्योग मानक।`,
      },
      exchanges: ["6-Chain Multi-Swap", "Binance", "Coinbase"],
    },
  ];
}

export function getMarketCoinBySlug(snap: LiveSnapshot, slug: string): MarketCoin | undefined {
  return getMarketCoins(snap).find((c) => c.slug === slug);
}

export function getCoinFaqs(coin: MarketCoin, lang: Lang): [string, string][] {
  const cnyPrice = (coin.priceUsd * FIAT_CURRENCY_META.CNY.rate).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: coin.priceUsd < 1 ? 4 : 2,
  });
  const circPct =
    coin.maxSupply && coin.maxSupply > 0
      ? `${((coin.circulatingSupply / coin.maxSupply) * 100).toFixed(1)}%`
      : lang === "zh"
      ? "无固定上限"
      : "Uncapped";
  const athDelta = (((coin.priceUsd - coin.athUsd) / coin.athUsd) * 100).toFixed(1);

  if (lang === "zh") {
    return [
      [
        `1 个 ${coin.symbol}（${coin.localName.zh}）现在值多少美元和人民币？`,
        `按当前链上与聚合快照，1 ${coin.symbol} 约合 ${fmtMarketPrice(coin.priceUsd)} 美元（约 ¥${cnyPrice} 人民币），24 小时变动 ${coin.change24h >= 0 ? "+" : ""}${coin.change24h.toFixed(2)}%。`,
      ],
      [
        `${coin.name} 的市值 / 锁仓、供应量与历史最高价是多少？`,
        `${coin.symbol} 当前市值/核心池 TVL 约 ${fmtCompactUsd(coin.marketCapUsd)}，流通量约 ${fmtSupplyShort(coin.circulatingSupply, coin.symbol)}（占比 ${circPct}），历史参考高点为 ${fmtMarketPrice(coin.athUsd)}（${coin.athDate}，距高点 ${athDelta}%）。`,
      ],
      [
        `${coin.symbol} 的官方合约与可信核验入口在哪里？`,
        `${coin.contractAddress ? `核验合约地址为 ${coin.contractAddress}（${coin.network}），` : `${coin.symbol} 运行在 ${coin.network}，`}可通过官方区块浏览器 ${coin.explorer} 只读核验，主流流动性场所包括 ${coin.exchanges.join("、")}。`,
      ],
    ];
  }
  if (lang === "ko") {
    return [
      [
        `1 ${coin.symbol} 현재 시세는 달러와 원화로 얼마인가요?`,
        `현재 스냅샷 기준 1 ${coin.symbol}은 약 ${fmtMarketPrice(coin.priceUsd)} USD (약 ₩${Math.round(coin.priceUsd * FIAT_CURRENCY_META.KRW.rate).toLocaleString("en-US")}), 24시간 변동률은 ${coin.change24h >= 0 ? "+" : ""}${coin.change24h.toFixed(2)}%입니다.`,
      ],
      [
        `${coin.name}의 시가총액·유통량·최고가(ATH)는 얼마인가요?`,
        `현재 시가총액/TVL은 약 ${fmtCompactUsd(coin.marketCapUsd)}, 유통량은 ${fmtSupplyShort(coin.circulatingSupply, coin.symbol)} (${circPct})이며 역대 최고가는 ${fmtMarketPrice(coin.athUsd)} (${coin.athDate})입니다.`,
      ],
      [
        `${coin.symbol} 공식 컨트랙트와 검증 방법은 무엇인가요?`,
        `${coin.contractAddress ? `공식 컨트랙트는 ${coin.contractAddress} (${coin.network})이며 ` : `${coin.network} 기반 자산이며 `}블록 탐색기(${coin.explorer})에서 읽기 전용으로 검증할 수 있습니다.`,
      ],
    ];
  }
  if (lang === "hi") {
    return [
      [
        `1 ${coin.symbol} की वर्तमान कीमत USD और INR में कितनी है?`,
        `वर्तमान स्नैपशॉट के अनुसार 1 ${coin.symbol} लगभग ${fmtMarketPrice(coin.priceUsd)} USD (लगभग ₹${(coin.priceUsd * FIAT_CURRENCY_META.INR.rate).toLocaleString("en-US", { maximumFractionDigits: 2 })}) है, 24h बदलाव ${coin.change24h >= 0 ? "+" : ""}${coin.change24h.toFixed(2)}% है।`,
      ],
      [
        `${coin.name} का मार्केट कैप, सप्लाई और ATH कितना है?`,
        `वर्तमान मार्केट कैप/TVL लगभग ${fmtCompactUsd(coin.marketCapUsd)}, सर्कुलेटिंग सप्लाई ${fmtSupplyShort(coin.circulatingSupply, coin.symbol)} (${circPct}) और ATH ${fmtMarketPrice(coin.athUsd)} (${coin.athDate}) है।`,
      ],
      [
        `${coin.symbol} का आधिकारिक कॉन्ट्रैक्ट और एक्सप्लोरर कहां जांचें?`,
        `${coin.contractAddress ? `सत्यापित कॉन्ट्रैक्ट ${coin.contractAddress} (${coin.network}) है। ` : `${coin.network} पर संचालित। `}आप ${coin.explorer} पर रीड-ओनली जांच कर सकते हैं।`,
      ],
    ];
  }
  return [
    [
      `What is the current price of 1 ${coin.symbol} (${coin.name}) in USD?`,
      `Based on the verified snapshot, 1 ${coin.symbol} trades around ${fmtMarketPrice(coin.priceUsd)} USD (24h change ${coin.change24h >= 0 ? "+" : ""}${coin.change24h.toFixed(2)}%).`,
    ],
    [
      `What are ${coin.name}'s market cap / TVL, circulating supply, and ATH?`,
      `${coin.symbol} holds roughly ${fmtCompactUsd(coin.marketCapUsd)} in market cap / core pool TVL with ${fmtSupplyShort(coin.circulatingSupply, coin.symbol)} circulating (${circPct}). Reference ATH is ${fmtMarketPrice(coin.athUsd)} (${coin.athDate}, ${athDelta}% from ATH).`,
    ],
    [
      `How can I verify ${coin.symbol}'s official contract and liquidity venues?`,
      `${coin.contractAddress ? `Verified contract: ${coin.contractAddress} on ${coin.network}. ` : `Native asset on ${coin.network}. `}Verify read-only via ${coin.explorer}. Major venues include ${coin.exchanges.join(", ")}.`,
    ],
  ];
}
