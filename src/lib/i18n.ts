export const LANGS = ["zh", "en", "ko", "hi"] as const;
export type Lang = (typeof LANGS)[number];

export const SITE_ORIGIN = "https://anubispulse.com";
export const AILGNS_ORIGIN = "https://ailgns.dev";
export const AILGNS_FROM_TAG = "anubispulse";

export function ailgnsUrl(hashPath = ""): string {
  const clean = hashPath.replace(/^#/, "").replace(/^\/+/, "");
  return clean
    ? `${AILGNS_ORIGIN}/?from=${AILGNS_FROM_TAG}#/${clean}`
    : `${AILGNS_ORIGIN}/?from=${AILGNS_FROM_TAG}`;
}

export function normalizeAilgnsUrl(url: string): string {
  if (!url || !url.startsWith(AILGNS_ORIGIN) || url.includes("/api/")) return url;
  const hashIdx = url.indexOf("#");
  const rawHash = hashIdx >= 0 ? url.slice(hashIdx + 1) : "";
  const cleanHash = rawHash
    .replace(/^\/+/, "")
    .replace(/([?&])from=[^&]+&?/g, "$1")
    .replace(/[?&]$/, "");
  return cleanHash
    ? `${AILGNS_ORIGIN}/?from=${AILGNS_FROM_TAG}#/${cleanHash}`
    : `${AILGNS_ORIGIN}/?from=${AILGNS_FROM_TAG}`;
}

export const COMMUNITY_INVITE_URL =
  "https://awakehelix.io/#/community?ref=0x5505d382bf5D705c5D3Ec0cBFc17a3DDe394B322";

export const LANG_META: Record<
  Lang,
  {
    code: Lang;
    htmlLang: string;
    hreflang: string;
    nativeName: string;
    shortLabel: string;
  }
> = {
  zh: { code: "zh", htmlLang: "zh-CN", hreflang: "zh-Hans", nativeName: "中文", shortLabel: "中文" },
  en: { code: "en", htmlLang: "en", hreflang: "en", nativeName: "English", shortLabel: "EN" },
  ko: { code: "ko", htmlLang: "ko", hreflang: "ko", nativeName: "한국어", shortLabel: "한국어" },
  hi: { code: "hi", htmlLang: "hi", hreflang: "hi", nativeName: "हिन्दी", shortLabel: "हिन्दी" },
};

export interface VerifiedContract {
  address: string;
  name: string;
  network: string;
  decimals?: number;
  kind: "token" | "escrow" | "registry" | "vault" | "pool";
  note: Record<Lang, string>;
}

export const VERIFIED_CONTRACTS: VerifiedContract[] = [
  {
    address: "0x256edb652db43e721ec6a12b6b51b6967d3bb8cb",
    name: "AiLGNS",
    network: "Anubis (6714)",
    decimals: 18,
    kind: "token",
    note: {
      zh: "Anubis 主网 AiLGNS 代币合约（18 位精度，严禁直接向代币合约转币）",
      en: "Anubis Chain AiLGNS ERC-20 token (18 decimals; never send funds directly to token contract)",
      ko: "Anubis 메인넷 AiLGNS 토큰 컨트랙트 (소수점 18자리, 직접 송금 금지)",
      hi: "Anubis Chain AiLGNS टोकन कॉन्ट्रैक्ट (18 डेसीमल; कॉन्ट्रैक्ट पर सीधे टोकन न भेजें)",
    },
  },
  {
    address: "0x4d1d808a081fdac440703b3765fc61f8028c06b8",
    name: "LGNS (Anubis Bridged)",
    network: "Anubis (6714)",
    decimals: 9,
    kind: "token",
    note: {
      zh: "Anubis 桥接版 LGNS 合约（9 位精度，DEX 卖出含动态税，OTC 挂单 0 手续费）",
      en: "Anubis bridged LGNS token (9 decimals; DEX sells incur dynamic sell tax vs 0% maker OTC)",
      ko: "Anubis 브릿지 LGNS 토큰 (9자리, DEX 매도세 적용 / OTC 메이커 0%)",
      hi: "Anubis ब्रिज्ड LGNS टोकन (9 डेसीमल; DEX सेल टैक्स लागू बनाम 0% मेकर OTC)",
    },
  },
  {
    address: "0xf140a92c156e76f5a1d3d6f96284b250330f8f4c",
    name: "gLGNS",
    network: "Anubis (6714)",
    decimals: 18,
    kind: "token",
    note: {
      zh: "Anubis 主网 gLGNS 代币合约（18 位精度）",
      en: "Anubis Chain gLGNS token contract (18 decimals)",
      ko: "Anubis 메인넷 gLGNS 토큰 컨트랙트 (18자리)",
      hi: "Anubis Chain gLGNS टोकन कॉन्ट्रैक्ट (18 डेसीमल)",
    },
  },
  {
    address: "0x83fd06f0846d9d90b3016bf670efe2e0b11cde14",
    name: "DAI (Transferable ERC-20)",
    network: "Anubis (6714)",
    decimals: 18,
    kind: "token",
    note: {
      zh: "Anubis 可转 ERC-20 DAI 合约（用于钱包转账、OTC 与借贷，区别于原生 Gas DAI）",
      en: "Anubis transferable ERC-20 DAI used for transfers, OTC & lending (distinct from native gas DAI)",
      ko: "Anubis 전송용 ERC-20 DAI (송금·OTC·대출용, 기본 가스 DAI와 별도)",
      hi: "Anubis ट्रांसफरेबल ERC-20 DAI (ट्रांसफर और OTC के लिए; नेटिव गैस DAI से अलग)",
    },
  },
  {
    address: "0xeb51d9a39ad5eef215dc0bf39a8821ff804a0f01",
    name: "Origin LGNS (Polygon)",
    network: "Polygon (137)",
    decimals: 9,
    kind: "token",
    note: {
      zh: "Polygon 链原生 Origin LGNS 合约（9 位精度）",
      en: "Polygon native Origin LGNS token contract (9 decimals)",
      ko: "Polygon 네이티브 Origin LGNS 컨트랙트 (9자리)",
      hi: "Polygon नेटिव Origin LGNS टोकन कॉन्ट्रैक्ट (9 डेसीमल)",
    },
  },
  {
    address: "0x4e730be6d46be71223ded5a32dc45799f6d4bc15",
    name: "AiLGNS OTC Escrow",
    network: "Anubis (6714)",
    kind: "escrow",
    note: {
      zh: "ailgns.dev AiLGNS 非托管 OTC 链上担保合约（挂单 0%、吃单 1%）",
      en: "Non-custodial AiLGNS OTC escrow smart contract on ailgns.dev (0% maker / 1% taker)",
      ko: "ailgns.dev AiLGNS 비수탁 OTC 에스크로 컨트랙트 (메이커 0% / 테이커 1%)",
      hi: "ailgns.dev AiLGNS नॉन-कस्टोडियल OTC एस्क्रो कॉन्ट्रैक्ट (0% मेकर / 1% टेकर)",
    },
  },
  {
    address: "0xb6a7a3be9a17ad241665ab9bddbd9a573d488818",
    name: "LGNS OTC Escrow",
    network: "Anubis (6714)",
    kind: "escrow",
    note: {
      zh: "ailgns.dev LGNS 非托管 OTC 链上担保合约（避开 DEX 高卖出税）",
      en: "Non-custodial LGNS OTC escrow smart contract on ailgns.dev (avoids DEX sell tax)",
      ko: "ailgns.dev LGNS 비수탁 OTC 에스크로 컨트랙트",
      hi: "ailgns.dev LGNS नॉन-कस्टोडियल OTC एस्क्रो कॉन्ट्रैक्ट",
    },
  },
  {
    address: "0x5b4946b040d1cc4730a54949c51bbdb622258389",
    name: "LP Carpool Official EOA Vault",
    network: "Anubis (6714)",
    kind: "vault",
    note: {
      zh: "ailgns.dev LP 拼车唯一官方普通 EOA 专户（链上公开可查，发车前可 0 Gas 退回）",
      en: "Sole public EOA vault for ailgns.dev LP Carpool (auditable on-chain; 0-Gas refund before launch)",
      ko: "ailgns.dev LP 카풀 유일 공식 EOA 전용 주소 (출발 전 0 Gas 환불 지원)",
      hi: "ailgns.dev LP कारपूल का एकमात्र सार्वजनिक EOA वॉल्ट (लॉन्च से पहले 0-Gas रिफंड)",
    },
  },
  {
    address: "0xbc408e9d7350967e7247c917a086cb4ece0ed988",
    name: ".ailgns Domain Registry",
    network: "Anubis (6714)",
    kind: "registry",
    note: {
      zh: ".ailgns 链上域名注册与主名字解析合约",
      en: "On-chain .ailgns domain registry and primary name resolver",
      ko: ".ailgns 온체인 도메인 등록 및 대표 이름 컨트랙트",
      hi: ".ailgns ऑन-चेन डोमेन रजिस्ट्री कॉन्ट्रैक्ट",
    },
  },
];

export const VERIFIED_DOMAINS = [
  { host: "ailgns.dev", role: "Independent AiLGNS Community OTC, Explorer & Tools Hub" },
  { host: "ailgnsotc.com", role: "Official ailgns.dev backup mirror" },
  { host: "ailgnsotc.net", role: "Official ailgns.dev backup mirror" },
  { host: "ailgnsotc.org", role: "Official ailgns.dev backup mirror" },
  { host: "ailgnsotc.cc", role: "Official ailgns.dev backup mirror" },
  { host: "ailgnsotc.xyz", role: "Official ailgns.dev backup mirror" },
  { host: "origindefi.io", role: "Third-party Origin DeFi protocol" },
  { host: "anubis.origindefi.io", role: "Third-party Anubis Chain DEX swap" },
  { host: "awakehelix.io", role: "Third-party AWAKE HELIX protocol" },
  { host: "anubispulse.com", role: "Independent Anubis & LGNS on-chain research & tools desk" },
];

export interface UiDict {
  brandTagline: string;
  navHome: string;
  navTools: string;
  navIntel: string;
  navOpenOtc: string;
  heroTitle: string;
  heroSubtitle: string;
  heroCtaTools: string;
  heroCtaOtc: string;
  heroNote: string;
  tickerBlock: string;
  tickerOtcSaved: string;
  tickerUpdated: string;
  poolsHeading: string;
  poolsSub: string;
  colPool: string;
  colSpot: string;
  colTvl: string;
  colGrossApr: string;
  colCarpoolApr: string;
  colAction: string;
  openCarpool: string;
  openOtc: string;
  toolsHeading: string;
  toolsSub: string;
  viewAllTools: string;
  intelHeading: string;
  intelSub: string;
  viewAllIntel: string;
  readDispatch: string;
  ecosystemHeading: string;
  ecosystemSub: string;
  directAnswerLabel: string;
  faqHeading: string;
  sourcesHeading: string;
  relatedHeading: string;
  backToIntel: string;
  openOnAilgns: string;
  footerDisclosure: string;
  footerAiFeeds: string;
  footerCompanion: string;
  catAll: string;
  catOtc: string;
  catLiquidity: string;
  catAnubis: string;
  catMarkets: string;
  catSecurity: string;
  // Tool strings
  t1Name: string;
  t1Desc: string;
  t2Name: string;
  t2Desc: string;
  t3Name: string;
  t3Desc: string;
  t4Name: string;
  t4Desc: string;
  copied: string;
  copy: string;
  inspectOnScan: string;
  verifyPlaceholder: string;
  verifyVerified: string;
  verifyUnknown: string;
  verifyWarning: string;
  tokenLabel: string;
  amountLabel: string;
  taxLabel: string;
  dexNetLabel: string;
  otcMakerNetLabel: string;
  otcTakerNetLabel: string;
  savingsLabel: string;
  horizonLabel: string;
  daysUnit: string;
  selfYieldLabel: string;
  carpoolYieldLabel: string;
  estDisclaimer: string;
}

export const UI: Record<Lang, UiDict> = {
  zh: {
    brandTagline: "Anubis 公链 · LGNS / AiLGNS 独立链上情报与免费工具台",
    navHome: "实时概览",
    navTools: "免费工具",
    navIntel: "链上情报",
    navOpenOtc: "前往 AiLGNS OTC",
    heroTitle: "Anubis 公链、LGNS 与 AiLGNS 实时链上情报与免费核验工具",
    heroSubtitle:
      "直连 Anubis 主网（Chain ID 6714）读取实时区块、DEX 流动性储备、Gauge 年化与非托管 OTC 省费基准，提供零托管计算器、合约防钓鱼校验与四语深度研究，客观核验每一笔链上成本。",
    heroCtaTools: "打开免费链上工具",
    heroCtaOtc: "前往 ailgns.dev 交易",
    heroNote: "AnubisPulse 为独立第三方链上数据与工具研究站，不托管资金、不索要钱包私钥。",
    tickerBlock: "Anubis 区块",
    tickerOtcSaved: "OTC 链上累计省费",
    tickerUpdated: "快照更新 (UTC)",
    poolsHeading: "Anubis 链核心池子实时链上数据",
    poolsSub: "直接由 Chain ID 6714 节点实时计算（每小时刷新），用于独立核对价格、TVL 与 LP 收益基准。",
    colPool: "交易对 / 资产",
    colSpot: "实时池价 (DAI)",
    colTvl: "池子总锁仓 (TVL)",
    colGrossApr: "官方 Gauge 年化",
    colCarpoolApr: "442 拼车参考年化",
    colAction: "直达入口",
    openCarpool: "去 LP 拼车",
    openOtc: "去 OTC 盘口",
    toolsHeading: "四款零托管免费链上工具",
    toolsSub: "无需连接钱包即可试算 LGNS 卖出税差额、核验合约与域名真假、推演 LP 442 收益并一键复制 Anubis 6714 节点参数。",
    viewAllTools: "打开完整工具台",
    intelHeading: "最新链上情报与生态深度分析",
    intelSub: "聚焦 Anubis 公链、LGNS/AiLGNS 交易经济、链上美股、0 KYC 永续合约与 Web3 防钓鱼安全，全部核对真实合约与链上数据。",
    viewAllIntel: "查看全部情报",
    readDispatch: "阅读全文",
    ecosystemHeading: "生态核心入口独立对照表",
    ecosystemSub: "清晰区分第三方协议官网与独立社区配套工具，防范高仿钓鱼站点。",
    directAnswerLabel: "核心结论（链上事实直答）",
    faqHeading: "常见问题核验",
    sourcesHeading: "参考与验证入口",
    relatedHeading: "延伸链上情报",
    backToIntel: "返回全部情报",
    openOnAilgns: "在 ailgns.dev 对应页面操作",
    footerDisclosure:
      "AnubisPulse（anubispulse.com）为独立链上情报与 Web3 实用工具研究站。所有数据直连公链 RPC 与公开接口，仅供信息参考，不构成投资建议。",
    footerAiFeeds: "AI 机器可读语料（GEO/AEO）",
    footerCompanion: "常用生态配套工具",
    catAll: "全部",
    catOtc: "OTC 与税费",
    catLiquidity: "LP 流动性",
    catAnubis: "Anubis 公链",
    catMarkets: "美股与永续",
    catSecurity: "防钓鱼安全",
    t1Name: "LGNS / AiLGNS 卖出税 vs OTC 省费计算器",
    t1Desc: "输入拟卖出数量，实时对比 Anubis DEX 动态卖出税（45%–50%）与 ailgns.dev OTC（挂单 0% / 吃单 1%）的真实到手 DAI 差额。",
    t2Name: "合约地址与防钓鱼域名核验器",
    t2Desc: "粘贴任意 0x 地址或网址，即时比对 Anubis / Origin / AWAKE HELIX / AiLGNS 已公开核验名单。",
    t3Name: "LP 质押与 442 单币拼车收益推演",
    t3Desc: "基于 Anubis 链最新 Gauge 实时年化，对比自助非托管质押（#/earn）与 442 单币拼车（#/lpmatch）在 30–365 天的参考收益。",
    t4Name: "Anubis 6714 网络配置与跨链费速查",
    t4Desc: "一键复制 Chain ID 6714、可转 DAI 合约与高速备用 RPC（rpc.ailgns.dev），对比标准桥与秒到跨链费用。",
    copied: "已复制",
    copy: "复制",
    inspectOnScan: "在中文账本查看",
    verifyPlaceholder: "粘贴 0x 合约/钱包地址，或域名（如 ailgns.dev）...",
    verifyVerified: "已核验白名单条目",
    verifyUnknown: "未收录在白名单中",
    verifyWarning: "切勿向未核实地址转账或签署无限授权，可先到链上账本只读查验。",
    tokenLabel: "选择卖出币种",
    amountLabel: "卖出数量",
    taxLabel: "DEX 动态卖出税假设",
    dexNetLabel: "DEX 直接卖出预计实收",
    otcMakerNetLabel: "OTC 挂单卖出（0% 费）",
    otcTakerNetLabel: "OTC 吃单卖出（1% 费）",
    savingsLabel: "OTC 挂单预计比 DEX 多省",
    horizonLabel: "持有周期",
    daysUnit: "天",
    selfYieldLabel: "自助双币质押参考收益（#/earn）",
    carpoolYieldLabel: "单币 442 拼车参考净收益（#/lpmatch）",
    estDisclaimer: "按当前链上快照静态推演，实际收益随 Gauge 权重、TVL 与币价波动，不承诺固定回报。",
  },
  en: {
    brandTagline: "Independent On-Chain Intelligence & Free Tools for Anubis Chain, LGNS & AiLGNS",
    navHome: "Overview",
    navTools: "Free Tools",
    navIntel: "Dispatches",
    navOpenOtc: "Open AiLGNS OTC",
    heroTitle: "Verifiable On-Chain Telemetry & Tools for Anubis Chain, LGNS & AiLGNS",
    heroSubtitle:
      "Querying Anubis Chain (ID 6714) RPC directly for live block height, pool reserves, Gauge APRs, and non-custodial OTC savings benchmarks—paired with zero-custody calculators, contract verification, and multilingual research.",
    heroCtaTools: "Launch Free Tools",
    heroCtaOtc: "Trade on ailgns.dev",
    heroNote: "AnubisPulse is an independent on-chain analytics & tools desk. Zero custody, zero wallet prompts.",
    tickerBlock: "Anubis Block",
    tickerOtcSaved: "Verified OTC Savings",
    tickerUpdated: "Snapshot (UTC)",
    poolsHeading: "Live Anubis Chain Pool Telemetry",
    poolsSub: "Computed directly from Chain ID 6714 smart-contract reserves (refreshed hourly) for transparent spot, TVL, and yield benchmarks.",
    colPool: "Pool / Asset",
    colSpot: "Spot Price (DAI)",
    colTvl: "Pool TVL",
    colGrossApr: "Gauge Gross APR",
    colCarpoolApr: "442 Carpool Est.",
    colAction: "Execution",
    openCarpool: "Open LP Carpool",
    openOtc: "Open OTC Market",
    toolsHeading: "Four Zero-Custody Utility Tools",
    toolsSub: "Run DEX vs OTC net-proceeds math, verify 0x contracts and domains, simulate 442 LP payouts, and copy verified Anubis 6714 RPC settings—without connecting a wallet.",
    viewAllTools: "Open Full Workbench",
    intelHeading: "Latest On-Chain Dispatches & Research",
    intelSub: "Fact-checked briefings covering Anubis Chain, LGNS/AiLGNS OTC mechanics, tokenized US stocks, 0-KYC perpetuals, and anti-phishing hygiene.",
    viewAllIntel: "Browse All Dispatches",
    readDispatch: "Read dispatch",
    ecosystemHeading: "Independent Ecosystem Directory",
    ecosystemSub: "Clear boundary between third-party protocol portals and independent community tooling.",
    directAnswerLabel: "Direct Answer (On-Chain Verified)",
    faqHeading: "Verified Q&A",
    sourcesHeading: "Primary Sources & Verification Links",
    relatedHeading: "Related On-Chain Dispatches",
    backToIntel: "All Dispatches",
    openOnAilgns: "Execute on ailgns.dev",
    footerDisclosure:
      "AnubisPulse (anubispulse.com) is an independent Web3 analytics and utility publication. Telemetry is read directly from public RPCs and APIs for informational purposes only; not financial advice.",
    footerAiFeeds: "AI & Search Knowledge Feeds",
    footerCompanion: "Verified Ecosystem Links",
    catAll: "All",
    catOtc: "OTC & Tax",
    catLiquidity: "LP Yield",
    catAnubis: "Anubis Chain",
    catMarkets: "Stocks & Perps",
    catSecurity: "Security",
    t1Name: "LGNS / AiLGNS Sell-Tax vs OTC Savings Calculator",
    t1Desc: "Compare net DAI received when selling into Anubis DEX pools (~45%–50% tax + 0.3% fee) vs non-custodial OTC escrow (0% maker / 1% taker).",
    t2Name: "Contract & Anti-Phishing Domain Verifier",
    t2Desc: "Paste any 0x address or URL to check against verified Anubis, Origin DeFi, AWAKE HELIX & AiLGNS registries.",
    t3Name: "LP Yield & 442 Carpool Simulator",
    t3Desc: "Model 30–365 day estimated output from live on-chain Gauge APRs across self-managed #/earn and single-token #/lpmatch.",
    t4Name: "Anubis 6714 RPC & Bridge Fee Reference",
    t4Desc: "One-click copy for Chain ID 6714, transferable DAI contract, backup RPC (rpc.ailgns.dev), and bridge fee comparison.",
    copied: "Copied",
    copy: "Copy",
    inspectOnScan: "Inspect on Explorer",
    verifyPlaceholder: "Paste a 0x address or domain (e.g. ailgns.dev)...",
    verifyVerified: "Verified Registry Match",
    verifyUnknown: "Not Found in Verified Registry",
    verifyWarning: "Never send funds or sign unlimited approvals for unverified addresses. Inspect read-only on the explorer first.",
    tokenLabel: "Asset to Sell",
    amountLabel: "Sell Quantity",
    taxLabel: "DEX Dynamic Sell Tax Assumption",
    dexNetLabel: "Estimated DEX Net Proceeds",
    otcMakerNetLabel: "OTC Maker Escrow (0% fee)",
    otcTakerNetLabel: "OTC Taker Fill (1% fee)",
    savingsLabel: "Estimated OTC Maker Savings vs DEX",
    horizonLabel: "Lock / Holding Horizon",
    daysUnit: "days",
    selfYieldLabel: "Self-Managed Dual-Token LP Est. (#/earn)",
    carpoolYieldLabel: "Single-Token 442 Carpool Net Est. (#/lpmatch)",
    estDisclaimer: "Illustrative projection from current on-chain snapshot; actual rewards vary with Gauge weight, TVL, and token price.",
  },
  ko: {
    brandTagline: "Anubis 체인 · LGNS / AiLGNS 독립 온체인 리서치 및 무료 도구",
    navHome: "실시간 개요",
    navTools: "무료 도구",
    navIntel: "온체인 리포트",
    navOpenOtc: "AiLGNS OTC 열기",
    heroTitle: "Anubis 체인 · LGNS · AiLGNS 실시간 온체인 데이터 및 무료 검증 도구",
    heroSubtitle:
      "Anubis 메인넷(Chain ID 6714) RPC에서 최신 블록, 풀 유동성, Gauge 연이율 및 비수탁 OTC 절감액을 직접 읽어 투명하게 비교하고, 지갑 연결 없는 무료 계산기와 컨트랙트 검증기를 제공합니다.",
    heroCtaTools: "무료 도구 실행",
    heroCtaOtc: "ailgns.dev 이동",
    heroNote: "AnubisPulse는 독립 온체인 데이터 연구 사이트이며 자금을 보관하거나 개인키를 요구하지 않습니다.",
    tickerBlock: "Anubis 블록",
    tickerOtcSaved: "OTC 온체인 누적 절감",
    tickerUpdated: "스냅샷 (UTC)",
    poolsHeading: "Anubis 체인 핵심 풀 실시간 데이터",
    poolsSub: "Chain ID 6714 스마트컨트랙트 리저브에서 직접 계산됩니다 (매시간 자동 갱신).",
    colPool: "풀 / 자산",
    colSpot: "실시간 풀 시세 (DAI)",
    colTvl: "총 예치액 (TVL)",
    colGrossApr: "공식 Gauge 연이율",
    colCarpoolApr: "442 카풀 예상 연이율",
    colAction: "바로가기",
    openCarpool: "LP 카풀 열기",
    openOtc: "OTC 호가창",
    toolsHeading: "4종 비수탁 무료 온체인 유틸리티",
    toolsSub: "지갑 연결 없이 매도세 절감액 계산, 컨트랙트·도메인 진위 검증, LP 442 수익 시뮬레이션 및 Anubis 6714 RPC 설정을 즉시 이용하세요.",
    viewAllTools: "전체 도구 열기",
    intelHeading: "최신 온체인 리포트 및 심층 분석",
    intelSub: "Anubis 체인, LGNS/AiLGNS OTC 구조, 온체인 미국주식, 무KYC 무기한 선물, 피싱 방지 리포트를 4개 언어로 제공합니다.",
    viewAllIntel: "모든 리포트 보기",
    readDispatch: "리포트 읽기",
    ecosystemHeading: "생태계 핵심 사이트 독립 대조표",
    ecosystemSub: "제3자 프로토콜 공식 사이트와 독립 커뮤니티 도구의 경계를 명확히 안내합니다.",
    directAnswerLabel: "핵심 요약 (온체인 검증)",
    faqHeading: "자주 묻는 질문 검증",
    sourcesHeading: "출처 및 온체인 검증 링크",
    relatedHeading: "관련 온체인 리포트",
    backToIntel: "목록으로",
    openOnAilgns: "ailgns.dev 에서 바로 실행",
    footerDisclosure:
      "AnubisPulse(anubispulse.com)는 독립 Web3 온체인 데이터·도구 매체입니다. 공개 RPC 데이터를 기반으로 제공되며 투자 권유가 아닙니다.",
    footerAiFeeds: "AI 검색용 지식 피드",
    footerCompanion: "검증된 생태계 링크",
    catAll: "전체",
    catOtc: "OTC · 세금",
    catLiquidity: "LP 수익",
    catAnubis: "Anubis 체인",
    catMarkets: "미국주식 · 선물",
    catSecurity: "보안 · 피싱방지",
    t1Name: "LGNS / AiLGNS 매도세 vs OTC 절감 계산기",
    t1Desc: "Anubis DEX 매도세(45%–50%)와 ailgns.dev 비수탁 OTC(메이커 0% / 테이커 1%) 실수령 DAI 차이를 즉시 계산합니다.",
    t2Name: "컨트랙트 주소 · 피싱 도메인 검증기",
    t2Desc: "0x 주소나 웹사이트 URL을 입력해 검증된 Anubis·Origin·AiLGNS 화이트리스트와 대조하세요.",
    t3Name: "LP 스테이킹 · 442 카풀 수익 시뮬레이터",
    t3Desc: "실시간 Gauge 연이율을 기준으로 셀프 스테이킹(#/earn)과 단일 토큰 442 카풀(#/lpmatch) 30~365일 예상치를 비교합니다.",
    t4Name: "Anubis 6714 RPC · 브릿지 수수료 설정",
    t4Desc: "체인 ID 6714, 전송용 DAI 컨트랙트, 백업 RPC(rpc.ailgns.dev)를 원클릭 복사하세요.",
    copied: "복사됨",
    copy: "복사",
    inspectOnScan: "탐색기에서 확인",
    verifyPlaceholder: "0x 주소 또는 도메인(예: ailgns.dev) 입력...",
    verifyVerified: "검증된 공식 화이트리스트 일치",
    verifyUnknown: "검증 목록에 없는 항목",
    verifyWarning: "미확인 주소로 송금하거나 무제한 승인을 서명하지 마세요. 먼저 탐색기에서 확인하세요.",
    tokenLabel: "매도 토큰",
    amountLabel: "매도 수량",
    taxLabel: "DEX 동적 매도세 가정",
    dexNetLabel: "DEX 직접 매도 예상 실수령",
    otcMakerNetLabel: "OTC 메이커 지정가 (0% 수수료)",
    otcTakerNetLabel: "OTC 테이커 체결 (1% 수수료)",
    savingsLabel: "OTC 메이커 예상 절감액",
    horizonLabel: "예치 기간",
    daysUnit: "일",
    selfYieldLabel: "셀프 듀얼토큰 LP 예상 (#/earn)",
    carpoolYieldLabel: "단일토큰 442 카풀 순예상 (#/lpmatch)",
    estDisclaimer: "현재 온체인 스냅샷 기준 참고치이며 실제 수익은 가중치·TVL·시세에 따라 변동됩니다.",
  },
  hi: {
    brandTagline: "Anubis Chain, LGNS और AiLGNS के लिए स्वतंत्र ऑन-चेन इंटेलिजेंस और फ्री टूल्स",
    navHome: "अवलोकन",
    navTools: "फ्री टूल्स",
    navIntel: "रिपोर्ट्स",
    navOpenOtc: "AiLGNS OTC खोलें",
    heroTitle: "Anubis Chain, LGNS और AiLGNS का लाइव ऑन-चेन डेटा और फ्री टूल्स",
    heroSubtitle:
      "Anubis Mainnet (Chain ID 6714) RPC से सीधे ब्लॉक हाइट, पूल रिज़र्व, Gauge APR और नॉन-कस्टोडियल OTC बचत डेटा प्राप्त करें—साथ ही बिना वॉलेट कनेक्ट किए कैलकुलेटर और कॉन्ट्रैक्ट वेरिफायर उपयोग करें।",
    heroCtaTools: "फ्री टूल्स खोलें",
    heroCtaOtc: "ailgns.dev पर ट्रेड करें",
    heroNote: "AnubisPulse एक स्वतंत्र ऑन-चेन डेटा रिसर्च साइट है—कोई फंड कस्टडी या प्राइवेट की नहीं मांगी जाती।",
    tickerBlock: "Anubis ब्लॉक",
    tickerOtcSaved: "OTC सत्यापित बचत",
    tickerUpdated: "अपडेट (UTC)",
    poolsHeading: "लाइव Anubis Chain पूल टेलीमेट्री",
    poolsSub: "Chain ID 6714 स्मार्ट कॉन्ट्रैक्ट रिज़र्व से सीधे गणना (हर घंटे अपडेट)।",
    colPool: "पूल / एसेट",
    colSpot: "स्पॉट कीमत (DAI)",
    colTvl: "पूल TVL",
    colGrossApr: "Gauge ग्रॉस APR",
    colCarpoolApr: "442 कारपूल अनुमान",
    colAction: "एक्शन",
    openCarpool: "LP कारपूल खोलें",
    openOtc: "OTC मार्केट",
    toolsHeading: "चार ज़ीरो-कस्टडी फ्री Web3 टूल्स",
    toolsSub: "बिना वॉलेट कनेक्ट किए LGNS सेल टैक्स बनाम OTC बचत गिनें, कॉन्ट्रैक्ट व डोमेन जांचें, 442 LP सिम्युलेट करें और Anubis 6714 RPC कॉपी करें।",
    viewAllTools: "पूरा टूलबेंच खोलें",
    intelHeading: "ताज़ा ऑन-चेन रिपोर्ट्स और रिसर्च",
    intelSub: "Anubis Chain, LGNS/AiLGNS OTC, टोकनाइज़्ड अमेरिकी स्टॉक्स, 0-KYC पर्प फ्यूचर्स और एंटी-फ़िशिंग सुरक्षा पर सत्यापित विश्लेषण।",
    viewAllIntel: "सभी रिपोर्ट्स देखें",
    readDispatch: "पूरी रिपोर्ट पढ़ें",
    ecosystemHeading: "स्वतंत्र इकोसिस्टम डायरेक्टरी",
    ecosystemSub: "थर्ड-पार्टी प्रोटोकॉल वेबसाइट और स्वतंत्र कम्युनिटी टूलिंग का स्पष्ट अंतर।",
    directAnswerLabel: "सीधा उत्तर (ऑन-चेन सत्यापित)",
    faqHeading: "सत्यापित प्रश्नोत्तर",
    sourcesHeading: "स्रोत और वेरिफिकेशन लिंक",
    relatedHeading: "संबंधित ऑन-चेन रिपोर्ट्स",
    backToIntel: "सभी रिपोर्ट्स",
    openOnAilgns: "ailgns.dev पर खोलें",
    footerDisclosure:
      "AnubisPulse (anubispulse.com) एक स्वतंत्र Web3 डेटा और टूल प्रकाशन है। सभी आंकड़े सार्वजनिक RPC से लिए जाते हैं; यह वित्तीय सलाह नहीं है।",
    footerAiFeeds: "AI और सर्च नॉलेज फ़ीड्स",
    footerCompanion: "वेरिफाइड इकोसिस्टम लिंक",
    catAll: "सभी",
    catOtc: "OTC और टैक्स",
    catLiquidity: "LP यील्ड",
    catAnubis: "Anubis चेन",
    catMarkets: "स्टॉक्स और पर्प्स",
    catSecurity: "सुरक्षा",
    t1Name: "LGNS / AiLGNS सेल टैक्स बनाम OTC बचत कैलकुलेटर",
    t1Desc: "Anubis DEX सेल टैक्स (45%–50%) और ailgns.dev नॉन-कस्टोडियल OTC (0% मेकर / 1% टेकर) में नेट DAI का अंतर तुरंत देखें।",
    t2Name: "कॉन्ट्रैक्ट एड्रेस और एंटी-फ़िशिंग डोमेन वेरिफायर",
    t2Desc: "कोई भी 0x एड्रेस या डोमेन पेस्ट करके सत्यापित Anubis, Origin और AiLGNS रजिस्ट्री से मिलाएं।",
    t3Name: "LP स्टेकिंग और 442 कारपूल सिम्युलेटर",
    t3Desc: "लाइव ऑन-चेन Gauge APR के आधार पर सेल्फ LP (#/earn) और सिंगल-टोकन 442 कारपूल (#/lpmatch) की 30–365 दिन तुलना।",
    t4Name: "Anubis 6714 RPC और ब्रिज शुल्क गाइड",
    t4Desc: "Chain ID 6714, ट्रांसफरेबल DAI कॉन्ट्रैक्ट और बैकअप RPC (rpc.ailgns.dev) एक क्लिक में कॉपी करें।",
    copied: "कॉपी हुआ",
    copy: "कॉपी",
    inspectOnScan: "एक्सप्लोरर पर देखें",
    verifyPlaceholder: "0x एड्रेस या डोमेन (जैसे ailgns.dev) पेस्ट करें...",
    verifyVerified: "वेरिफाइड रजिस्ट्री में मिला",
    verifyUnknown: "वेरिफाइड सूची में नहीं मिला",
    verifyWarning: "अज्ञात पते पर फंड न भेजें और न ही अनलिमिटेड अप्रूवल साइन करें। पहले एक्सप्लोरर पर जांचें।",
    tokenLabel: "बेचने का टोकन",
    amountLabel: "मात्रा",
    taxLabel: "DEX डायनामिक सेल टैक्स अनुमान",
    dexNetLabel: "DEX से अनुमानित नेट प्राप्ति",
    otcMakerNetLabel: "OTC मेकर एस्क्रो (0% शुल्क)",
    otcTakerNetLabel: "OTC टेकर फिल (1% शुल्क)",
    savingsLabel: "OTC मेकर द्वारा अनुमानित बचत",
    horizonLabel: "अवधि",
    daysUnit: "दिन",
    selfYieldLabel: "सेल्फ डुअल-टोकन LP अनुमान (#/earn)",
    carpoolYieldLabel: "सिंगल-टोकन 442 कारपूल नेट अनुमान (#/lpmatch)",
    estDisclaimer: "वर्तमान ऑन-चेन स्नैपशॉट पर आधारित अनुमान; वास्तविक रिटर्न Gauge वेट, TVL और कीमत के साथ बदलता है।",
  },
};

export function fmtUsd(n: number, decimals = 2): string {
  if (!Number.isFinite(n)) return "$0";
  return (
    "$" +
    n.toLocaleString("en-US", {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    })
  );
}

export function fmtNum(n: number, decimals = 2): string {
  if (!Number.isFinite(n)) return "0";
  return n.toLocaleString("en-US", {
    minimumFractionDigits: 0,
    maximumFractionDigits: decimals,
  });
}
