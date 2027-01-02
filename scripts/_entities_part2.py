# -*- coding: utf-8 -*-
"""
Entities Part 2: Products 6 to 10 (37 entities total)
  6. tradingview-signals (7)
  7. artemis-chains (8)
  8. tokenterminal-revenue (8)
  9. polymarket-odds (7)
  10. cryptobubbles-heatmap (7)
"""
from __future__ import annotations

AILGNS = "https://ailgns.dev"


def cta(route: str) -> str:
    clean = route.lstrip("#").lstrip("/")
    return f"{AILGNS}/?from=anubispulse#/{clean}" if clean else f"{AILGNS}/?from=anubispulse"


def m(zh_l, en_l, ko_l, hi_l, val, delta, tone, zh_n, en_n, ko_n, hi_n):
    return {
        "label": {"zh": zh_l, "en": en_l, "ko": ko_l, "hi": hi_l},
        "value": val,
        "delta": delta,
        "tone": tone,
        "note": {"zh": zh_n, "en": en_n, "ko": ko_n, "hi": hi_n},
    }


def r(zh_l, en_l, ko_l, hi_l, score, bench):
    return {
        "label": {"zh": zh_l, "en": en_l, "ko": ko_l, "hi": hi_l},
        "score": score,
        "benchmarkScore": bench,
    }


def build_part2(start_index: int = 39) -> list[dict]:
    items: list[dict] = []
    idx = start_index - 1

    # =========================================================================
    # 6. TRADINGVIEW-SIGNALS (7 entities -> #/perp)
    # =========================================================================
    tv_specs = [
        ("rsi-divergence", "RSI (14) Divergence", "classic", "BTC", 29, 18, 45, True,
         "RSI < 30 / > 70", "Reversal Trigger", "emerald", "4H & 1D", "Best Timeframes", "1 : 2.6", "Target R:R", "64%+", "With S1/R1 Confirm",
         [90, 88, 72, 85, 91],
         ("RSI (14) 顶底背离实战与 Pivot 支撑阻力共振策略", "RSI 顶底背离实战", "动量背离信号",
          "拆解价格创新低而 RSI (14) 抬高的看涨底背离、超买顶背离识别法则，联动下方枢轴点矩阵设定止损与目标。",
          "RSI (14) 背离是捕捉加密趋势动能衰竭最经典的技术形态：当价格创出新低但 RSI 在 30 以下抬高形成底背离，且恰好落在 Pivot S1/S2 支撑带时，往往触发高质量波段反转；反之在 70 以上顶背离叠加 R1/R2 阻力则是高胜率减仓信号。",
          ["4H 与日线级别的 RSI 背离可靠性远高于 5 分钟图，能有效过滤合约插针假信号。", "强单边牛市中 RSI 可在 70 以上连续钝化，切忌单凭超买直接逆势摸顶做空，必须等待结构跌破 Pivot P 确认。", "在下方输入当日高低收与 RSI 读数，直接导出 S1–R1 盈亏比并前往 AiLGNS 0-KYC 永续挂限价单。"]),
         ("RSI (14) Divergence Playbook & Pivot Level Confluence", "RSI Divergence", "Momentum Reversal",
          "Identify bullish and bearish RSI (14) divergences on 4H/1D crypto charts and confirm entries against Pivot S1/R1.",
          "RSI (14) divergence exposes fading trend momentum before price reverses. Bullish divergence—lower price lows paired with higher RSI lows near 30 at Pivot S1/S2—offers strong swing R:R, while bearish divergence above 70 near R1/R2 warns of exhaustion.",
          ["Prioritize 4H and Daily divergences over noisy 5m charts to filter stop-hunting wicks.", "Never short strong trends solely because RSI > 70; wait for a structural close below the central Pivot.", "Plug OHLC levels into the calculator below to export exact S1–R1 stop and take-profit ladders."]),
         ("RSI(14) 다이버전스 실전 · 피벗 지지/저항 공명 전략", "RSI 다이버전스", "모멘텀 반전",
          "4H·일봉 RSI(14) 상승/하락 다이버전스와 피벗 S1/R1 지지·저항 결합 매매 기준.",
          "RSI(14) 다이버전스는 가격과 모멘텀의 괴리를 통해 추세 전환을 포착합니다. 피벗 S1/S2 지지선과 RSI 30 부근 상승 다이버전스가 겹칠 때 손익비가 극대화됩니다.",
          ["5분봉 노이즈보다 4시간봉·일봉 다이버전스 신뢰도가 압도적으로 높습니다.", "강세장 RSI 70 초과만으로 역추세 숏을 잡지 말고 피벗 이탈을 확인하세요.", "아래 계산기에서 S1–R1 손익비를 산출해 AiLGNS 무KYC 선물에 지정가 적용하세요."]),
         ("RSI (14) डाइवर्जेंस प्लेबुक और पिवट कन्फ्लुएंस रणनीति", "RSI डाइवर्जेंस", "मोमेंटम रिवर्सल",
          "4H/1D क्रिप्टो चार्ट पर बुलिश व बेयरिश RSI (14) डाइवर्जेंस को Pivot S1/R1 के साथ सत्यापित करें।",
          "RSI (14) डाइवर्जेंस ट्रेंड की थकान को पहले पहचानता है। जब कीमत नया लो बनाए लेकिन RSI 30 के पास ऊपर उठे और Pivot S1/S2 पर सपोर्ट मिले, तो बेहतरीन रिस्क-रिवॉर्ड सेटअप बनता है।",
          ["4H और डेली टाइमफ्रेम पर सिग्नल 5m चार्ट से कहीं अधिक विश्वसनीय होते हैं।", "मजबूत बुल ट्रेंड में केवल RSI >70 देखकर शॉर्ट न करें; पिवट ब्रेक की पुष्टि लें।", "नीचे OHLC भरकर सटीक S1–R1 लक्ष्य निकालें और AiLGNS 0-KYC पर्प्स पर ट्रेड करें।"])),

        ("macd-crossover", "MACD (12,26,9)", "classic", "ETH", 57, 64, 18, True,
         "12 / 26 / 9", "Zero-Line Cross", "emerald", "Trend Follow", "Best in Moves", "1 : 2.3", "Swing Target", "Lag Filter", "Pair w/ EMA",
         [84, 82, 86, 88, 86],
         ("MACD (12,26,9) 零轴金叉死叉与柱状动能实战台", "MACD 金叉动能台", "趋势跟随核心",
          "解析 MACD 快慢线金叉/死叉、零轴上方二次加速与 Histogram 柱状体拐点，结合枢轴阻力位规划趋势仓位。",
          "MACD（12, 26, 9）是加密中长周期趋势跟随的核心引擎：零轴上方的二次金叉叠加 Histogram 柱状体由负转正，往往代表主升浪加速段；而在震荡箱体中则需配合 EMA 与 Pivot P 过滤反复金叉磨损。",
          ["「水上金叉」（零轴上方金叉）胜率远高于水下弱势金叉，适合顺势加仓并沿 S1 上移保护止损。", "当价格继续上涨但 MACD 柱状体高度连续萎缩（动能背离），是提前锁定部分利润的先行信号。", "在下方输入当前 MACD Histogram 与 OHLC 价格，一键生成综合多空评级与目标阻力梯队。"]),
         ("MACD (12,26,9) Crossover & Histogram Momentum Desk", "MACD Crossover", "Trend Engine",
          "Separate high-conviction above-zero MACD crossovers from choppy whipsaws using EMA alignment and Pivot levels.",
          "MACD (12, 26, 9) drives systematic crypto trend following: bullish crossovers above the zero line paired with expanding positive histograms often launch impulse legs, while EMA and Pivot filters suppress range-bound whipsaws.",
          ["Zero-line-above bullish crosses carry much higher follow-through than weak oversold bounces.", "Shrinking histogram bars while price grinds higher warn of slowing impulse before a cross occurs.", "Enter live OHLC and MACD histogram values below to score trend bias and R1–R3 targets."]),
         ("MACD(12,26,9) 골든크로스 · 히스토그램 추세 모멘텀 데스크", "MACD 크로스", "추세 추종 핵심",
          "0선 위 골든크로스와 히스토그램 반전을 EMA·피벗 지지선과 결합해 휩소를 걸러내는 실전 가이드.",
          "MACD(12,26,9)는 중장기 추세 추종의 핵심 지표로, 0선 상단 골든크로스와 양수 히스토그램 확대가 결합될 때 강한 추세 구간이 형성됩니다.",
          ["0선 위 골든크로스가 0선 아래 반등보다 추세 지속력이 높습니다.", "가격 상승 중 히스토그램이 축소되면 분할 익절을 준비하세요.", "아래 입력창에 OHLC와 MACD 값을 넣어 R1–R3 목표가를 계산하세요."]),
         ("MACD (12,26,9) क्रॉसओवर और हिस्टोग्राम मोमेंटम डेस्क", "MACD क्रॉसओवर", "ट्रेंड इंजन",
          "ज़ीरो-लाइन के ऊपर MACD गोल्डन क्रॉस और हिस्टोग्राम विस्तार को EMA व पिवट स्तरों से सत्यापित करें।",
          "MACD (12, 26, 9) क्रिप्टो ट्रेंड-फॉलोइंग का प्रमुख टूल है: ज़ीरो-लाइन से ऊपर बुलिश क्रॉसओवर और बढ़ता हिस्टोग्राम तेज़ ट्रेंड लहर की शुरुआत दर्शाता है।",
          ["ज़ीरो-लाइन के ऊपर क्रॉसओवर रेंज-बाउंड क्रॉस से अधिक विश्वसनीय होते हैं।", "कीमत बढ़ने पर हिस्टोग्राम सिकुड़ना प्रॉफिट बुकिंग का शुरुआती संकेत है।", "नीचे OHLC और MACD डालकर R1–R3 टारगेट निकालें।"])),

        ("bollinger-squeeze", "Bollinger Band %B", "camarilla", "SOL", 63, 88, 3.2, True,
         "20 SMA ± 2σ", "Squeeze Breakout", "amber", "%B > 85 / < 15", "Band Extremes", "Volatility", "Compression", "2×–4× Move", "Post-Squeeze",
         [88, 92, 74, 84, 90],
         ("布林带极窄收口（Bollinger Squeeze）变盘突破实战台", "布林带收口突破", "波动率压缩爆发",
          "利用布林带宽度收窄至周期低点与 %B 突破上/下轨信号，提前埋伏加密资产剧烈单边变盘行情。",
          "加密资产波动率呈强周期聚类：当 20 周期布林带带宽压缩至近 30 日极值（Bollinger Squeeze），意味着多空筹码高度收敛、大级别单边变盘一触即发。结合 Camarilla 紧凑枢轴与成交量放量确认真突破，可将盈亏比推升至 3× 以上。",
          ["警惕收口后的第一次「假突破插针」（Fakeout）：等待 1H/4H 实体 K 线稳收在 R1 或布林上轨之外再顺势进场。", "布林带 %B 位于 85%–100% 沿上轨“贴轨漫步”是强趋势特征，绝不可误判为超买逆势做空。", "使用下方 Camarilla 模式搭配 %B 滑块，秒算紧止损与三档爆发目标位。"]),
         ("Bollinger Band Squeeze & %B Volatility Breakout Playbook", "Bollinger Squeeze", "Volatility Expansion",
          "Detect low-volatility Bollinger Band compressions and confirm directional breakouts with Camarilla pivots and %B.",
          "Crypto volatility cycles between compression and expansion. When 20-period Bollinger Band width narrows to multi-week lows (the Squeeze), directional expansion is imminent—pairing %B breakouts with Camarilla pivot closes filters fakeouts.",
          ["Wait for a clean 1H/4H candle close outside R1/upper band to avoid the classic initial fakeout wick.", "Walking the upper band (%B > 85%) signals trend strength, not an automatic short entry.", "Use the pre-selected Camarilla pivot ladder below to map tight breakout stops and expansion targets."]),
         ("볼린저 밴드 스퀴즈(%B) 변동성 폭발 돌파 실전 데스크", "볼린저 스퀴즈", "변동성 응축 돌파",
          "볼린저 밴드 폭 축소(스퀴즈)와 %B 상·하단 돌파를 카마릴라 피벗과 결합해 가짜 돌파를 걸러냅니다.",
          "20기간 볼린저 밴드 폭이 수 주 최저치로 응축되면 대형 추세 돌파가 임박합니다. %B 돌파와 1H/4H 캔들 종가 확인, 카마릴라 피벗을 함께 사용해 손익비를 극대화하세요.",
          ["스퀴즈 직후 첫 번째 휩소(가짜 돌파)를 피하려면 1H/4H 종가 안착을 확인하세요.", "%B 85% 이상 밴드 타기는 강세 추세이므로 역추세 숏을 피하세요.", "아래 카마릴라 피벗으로 타이트한 손절과 목표가를 산출하세요."]),
         ("बोलिंजर बैंड स्क्वीज़ और %B वोलैटिलिटी ब्रेकआउट प्लेबुक", "बोलिंजर स्क्वीज़", "वोलैटिलिटी विस्तार",
          "कम-वोलैटिलिटी बोलिंजर बैंड संकुचन और %B ब्रेकआउट को Camarilla पिवट के साथ सत्यापित करें।",
          "जब 20-पीरियड बोलिंजर बैंड बेहद संकीर्ण (Squeeze) हो जाते हैं, तो बड़ा दिशात्मक ब्रेकआउट करीब होता है। %B ब्रेकआउट और Camarilla स्तरों का संगम फेकआउट से बचाता है।",
          ["पहले फेकआउट विक से बचने के लिए 1H/4H कैंडल क्लोज़ की प्रतीक्षा करें।", "%B >85% पर बैंड के साथ चलना मजबूत ट्रेंड है, शॉर्ट सिग्नल नहीं।", "नीचे प्री-सेलेक्टेड Camarilla पिवट से स्टॉप और टारगेट तय करें।"])),

        ("pivot-points-intraday", "Intraday Pivot Points", "woodie", "BTC", 54, 58, 85, True,
         "P / R1–R3 / S1–S3", "Zero-Lag Levels", "emerald", "Woodie & Classic", "4 Algorithms", "UTC 00:00", "Daily Reset", "Institutional", "Order Clusters",
         [96, 94, 90, 92, 95],
         ("日内枢轴点（Classic / Woodie / Camarilla）支撑阻力实战台", "日内枢轴点实战", "零滞后关键价位",
          "用前一日高、低、收盘价精确算出当日零滞后多空分水岭 P 及 R1–R3 / S1–S3 挂单集群。",
          "与滞后的均线不同，日内枢轴点（Pivot Points）在每日 UTC 00:00 开盘即静态锁定全天核心多空分水岭 P、三级阻力 R1–R3 与三级支撑 S1–S3，被大量量化做市商与永续合约短线交易员用作挂单与止盈锚点。",
          ["开盘后价格站稳 P 上方且回踩不破，当日以逢低在 P/S1 做多至 R1/R2 为主；有效跌破 P 则反手看空至 S1/S2。", "Woodie 枢轴赋予收盘价双倍权重，更适合 24/7 连续交易的加密现货与永续市场。", "直接修改下方 H/L/C 并一键切换 4 套算法，实时导出距离现价的百分比与盈亏比。"]),
         ("Intraday Pivot Points (Classic, Woodie & Camarilla) Execution Desk", "Intraday Pivots", "Zero-Lag Levels",
          "Compute static UTC 00:00 Pivot P and R1–R3 / S1–S3 liquidity magnets using four institutional algorithms.",
          "Unlike lagging moving averages, daily Pivot Points fix objective resistance (R1–R3), support (S1–S3), and the central balance level (P) at UTC 00:00—serving as shared orderbook magnets across crypto perpetuals.",
          ["Above P favors buying P/S1 retests targeting R1/R2; sustained closes below P shift bias toward S1/S2.", "Woodie pivots double-weight the close, fitting 24/7 crypto momentum seamlessly.", "Switch across Classic, Fibonacci, Woodie, and Camarilla below to export exact level distances."]),
         ("인트라데이 피벗 포인트(Classic · Woodie · Camarilla) 매매 데스크", "일중 피벗 포인트", "무지연 핵심 가격",
          "전일 고·저·종가로 UTC 00:00 기준 당일 중심선 P와 R1–R3 / S1–S3 매물대 목표가를 즉시 계산합니다.",
          "피벗 포인트는 이동평균과 달리 지연이 없으며 매일 UTC 00:00에 R1~R3 저항과 S1~S3 지지 가격을 고정해 단기 선물 지정가 기준으로 널리 쓰입니다.",
          ["가격이 중심 P 위에서 지지받으면 R1/R2 목표 매수, P 하향 이탈 시 S1/S2 목표 매도가 기본 전략입니다.", "Woodie 공식은 종가에 2배 가중치를 두어 24시간 암호화폐 시장에 적합합니다.", "아래에서 4가지 피벗 공식을 즉시 전환해 R:R 비율을 확인하세요."]),
         ("इंट्राडे पिवट पॉइंट्स (Classic, Woodie और Camarilla) डेस्क", "इंट्राडे पिवट्स", "ज़ीरो-लैग स्तर",
          "पिछले दिन के High, Low और Close से UTC 00:00 के सटीक Pivot P और R1–R3 / S1–S3 स्तर निकालें।",
          "मूविंग एवरेज के विपरीत, पिवट पॉइंट्स बिना किसी देरी के प्रतिदिन UTC 00:00 पर सटीक सपोर्ट (S1–S3) और रेजिस्टेंस (R1–R3) तय करते हैं।",
          ["Pivot P के ऊपर स्थिर कीमत R1/R2 लक्ष्य का संकेत देती है; P के नीचे क्लोज़ S1/S2 की ओर झुकाव दिखाता है।", "Woodie पिवट क्लोज़ को दोगुना भार देता है जो 24/7 क्रिप्टो के लिए उपयुक्त है।", "नीचे चारों पिवट एल्गोरिद्म बदलकर सटीक स्तर दूरी देखें।"])),

        ("ema-200-trend", "EMA 200 Trend Filter", "classic", "BTC", 60, 66, 110, True,
         "EMA 200 Line", "Bull/Bear Divider", "emerald", "4H & 1D", "Regime Filter", "50/200 Cross", "Golden / Death", "Whale Algo", "Dynamic S/R",
         [92, 95, 88, 90, 84],
         ("EMA 200 牛熊分界线与多头趋势回踩实战指南", "EMA 200 牛熊线", "机构趋势滤网",
          "用日线与 4H EMA 200 区分加密牛熊大格局，过滤逆势做空爆仓风险并精准把握回踩买点。",
          "日线与 4 小时 EMA 200 是全球量化基金与趋势交易员公认的牛熊分水岭：价格稳居 EMA 200 上方且均线拐头向上时，任何向 S1/EMA 200 的缩量回踩均是顺势低吸良机；跌破并反抽受阻于 EMA 200 则应全面转向防守。",
          ["把 EMA 200 当作「交易许可滤网」：在 EMA 200 上方只做多或持有现货，在 EMA 200 下方严控仓位绝不盲目扛多。", "结合 EMA 50 与 EMA 200 黄金交叉/死亡交叉，同步验证 MACD 零轴方向提高胜率。", "勾选下方 EMA 状态开关即可观察均线方向如何改变五维综合趋势得分。"]),
         ("EMA 200 Bull/Bear Regime Filter & Pullback Execution Guide", "EMA 200 Trend", "Institutional Filter",
          "Use the 4H and Daily 200 EMA to separate structural bull trends from bear rallies and avoid counter-trend liquidations.",
          "The 200-period Exponential Moving Average (EMA 200) on 4H and Daily charts serves as crypto's institutional bull/bear divider. Staying aligned with EMA 200 direction—buying controlled pullbacks above it and de-risking below—eliminates most counter-trend wipeouts.",
          ["Treat EMA 200 as a directional permission filter: long pullbacks above, stay defensive below.", "Pair 50/200 EMA crosses with MACD and Pivot P confirmation to avoid mid-range chop.", "Toggle the EMA position switch below to see its live impact on composite technical scoring."]),
         ("EMA 200 강세/약세 추세 필터 · 눌림목 매매 가이드", "EMA 200 추세선", "기관 추세 필터",
          "4H·일봉 EMA 200으로 상승장/하락장 국면을 판별하고 역추세 청산을 예방하는 전략.",
          "4시간·일봉 EMA 200은 기관과 퀀트 시스템이 공통으로 사용하는 강세/약세 분기선입니다. EMA 200 상단에서는 눌림목 매수, 하단에서는 보수적 리스크 관리가 핵심입니다.",
          ["EMA 200 위에서는 추세 추종 매수 위주, 아래에서는 공격적 롱 진입을 자제하세요.", "EMA 50/200 교차와 피벗 P 지지를 결합하면 승률이 높아집니다.", "아래 EMA 체크박스로 종합 기술 점수 변화를 즉시 확인하세요."]),
         ("EMA 200 बुल/बेयर ट्रेंड फ़िल्टर और पुलबैक रणनीति", "EMA 200 ट्रेंड", "संस्थागत फ़िल्टर",
          "4H और डेली EMA 200 से बुल और बेयर बाज़ार की पहचान करें तथा काउंटर-ट्रेंड लिक्विडेशन से बचें।",
          "4H और डेली चार्ट पर EMA 200 क्रिप्टो का प्रमुख बुल/बेयर विभाजक है। EMA 200 के ऊपर पुलबैक खरीदना और नीचे रक्षात्मक रहना बड़े नुकसान रोकता है।",
          ["EMA 200 को दिशात्मक अनुमति फ़िल्टर मानें: ऊपर लॉन्ग बायस, नीचे सावधानी।", "सटीकता के लिए 50/200 EMA क्रॉस को MACD और Pivot P के साथ मिलाएं।", "नीचे EMA टॉगल बदलकर समग्र टेक्निकल स्कोर का प्रभाव देखें।"])),

        ("vwap-institutional", "Institutional VWAP", "classic", "ETH", 56, 62, 16, True,
         "Σ(P×V) / ΣV", "Volume-Weighted", "emerald", "Mean Reversion", "±1σ / ±2σ Bands", "Whale Bench", "Algo Fill Anchor", "0-KYC Perp", "Tight Execution",
         [91, 90, 82, 89, 92],
         ("机构成交量加权均价（VWAP）与日内均值回归策略", "VWAP 机构均价", "主力成本锚点",
          "解析机构做市与量化算法最看重的 VWAP 成交量加权均价，利用价格偏离 ±2σ 回归中轴捕捉日内高胜率单。",
          "VWAP（Volume Weighted Average Price）按成交量对每笔价格加权，真实反映当日或当周全市场买方的平均持仓成本。机构执行算法通常在 VWAP 下方分批吸筹、在 VWAP 上方派发，将其与 Pivot P 重合区结合可定位最强日内支撑阻力。",
          ["当盘中价格同时站上当日 VWAP 与中心枢轴 P 时，代表多头掌控主力成本线，回调至重合位买盘最密集。", "日内急拉偏离 VWAP 超过 2 倍标准差且 RSI > 75 时，追高盈亏比极差，优先等待回踩均值。", "结合下方 OHLC 枢轴矩阵与 AiLGNS 0-KYC 永续合约低滑点执行日内策略。"]),
         ("Institutional VWAP & Intraday Mean-Reversion Execution Guide", "Institutional VWAP", "Whale Cost Anchor",
          "Align entries with Volume-Weighted Average Price (VWAP) and Pivot P confluence where institutional algos execute.",
          "VWAP weights price by traded volume to reveal the market's true average cost basis for the session or week. Institutional execution algos accumulate below VWAP and distribute above—making VWAP + Pivot P confluence one of crypto's cleanest intraday edges.",
          ["When price holds above both session VWAP and Pivot P, pullbacks into that zone attract strong algorithmic bids.", "Avoid chasing vertical spikes >2σ above VWAP with RSI > 75; wait for mean reversion.", "Combine the Pivot ladder below with 0-KYC Hyperliquid perps on AiLGNS for clean fills."]),
         ("기관 거래량가중평균가(VWAP) · 장중 평균회귀 실행 가이드", "VWAP 기관 평균가", "세력 평균단가",
          "기관 알고리즘의 핵심 기준인 VWAP와 피벗 P 중첩 구간을 활용해 장중 고승률 진입점을 찾습니다.",
          "VWAP는 거래량 가중 평균 단가로 당일 시장 참여자의 실제 평균 매수가를 보여줍니다. VWAP와 피벗 P가 겹치는 구간은 가장 신뢰도 높은 장중 지지·저항으로 작동합니다.",
          ["가격이 VWAP와 피벗 P 위에 동시 안착하면 눌림목 매수 우위가 강해집니다.", "VWAP +2σ 이상 급등 추격을 피하고 평균 회귀 구간을 기다리세요.", "아래 피벗 매트릭스로 목표가를 잡고 AiLGNS 무KYC 선물에서 체결하세요."]),
         ("संस्थागत VWAP और इंट्राडे मीन-रिवर्ज़न निष्पादन गाइड", "VWAP संस्थागत औसत", "व्हेल कॉस्ट एंकर",
          "संस्थागत एल्गो के प्रमुख स्तर VWAP और Pivot P के संगम से सटीक इंट्राडे एंट्री और एग्ज़िट तय करें।",
          "VWAP (वॉल्यूम वेटेड एवरेज प्राइस) सत्र की वास्तविक औसत लागत दिखाता है। जब कीमत VWAP और Pivot P दोनों के ऊपर टिके, तो पुलबैक पर मजबूत बाइंग सपोर्ट मिलता है।",
          ["VWAP और Pivot P के संगम क्षेत्र में उच्चतम लिक्विडिटी प्रतिक्रिया मिलती है।", "VWAP से +2σ ऊपर तेज़ उछाल का पीछा करने से बचें।", "नीचे पिवट लैडर से लक्ष्य निकालें और AiLGNS 0-KYC पर्प्स पर ट्रेड करें।"])),

        ("fibonacci-retracement", "Fibonacci 0.382 / 0.618", "fibonacci", "SOL", 48, 42, 1.4, True,
         "0.382 / 0.618", "Golden Pocket", "emerald", "0.618 – 0.65", "Highest Bounce", "1.618 Ext.", "Trend Target", "Auto Calc", "Fib Pivot Built-in",
         [94, 88, 84, 87, 94],
         ("斐波那契黄金回调位（0.382 / 0.618）与拓展目标位计算台", "斐波那契黄金分割", "0.618 黄金口袋",
          "预选 Fibonacci 枢轴算法，精确测算波段回踩 0.382 / 0.618 黄金口袋支撑与 1.0 / 1.618 拓展止盈位。",
          "斐波那契黄金分割（0.382、0.618 回调与 1.0/1.618 拓展）是加密波段交易员最普遍的共同锚点：强势主升浪回踩常止步于 0.382（S1），标准深度回调则集中反弹于 0.618（S2 黄金口袋），形成自我实现的流动性订单墙。",
          ["在下方已自动切换为 Fibonacci 枢轴算法：R1/S1 对应 ±0.382×波幅，R2/S2 对应 ±0.618×波幅，R3/S3 对应 ±1.0×波幅。", "0.618 回踩位若与历史前高支撑或 EMA 200 重合，即构成机构级高盈亏比反转区。", "切忌将止损紧贴 0.618 整数位（极易被扫针），应放在 0.786 或 S3 外侧并按 R:R ≥ 2× 配置仓位。"]),
         ("Fibonacci Retracement (0.382 / 0.618) & Extension Pivot Calculator", "Fibonacci Retracement", "0.618 Golden Pocket",
          "Pre-selected to Fibonacci pivots: compute 0.382 / 0.618 retracement magnets and 1.0 extension targets instantly.",
          "Fibonacci retracements (0.382 and the 0.618 golden pocket) anchor collective crypto swing orderbooks. Strong trends often bounce off 0.382 (S1), while deeper pullbacks cluster around 0.618 (S2) before extending toward R2/R3.",
          ["Pre-set below to Fibonacci pivot math: R1/S1 = P ± 0.382×Range, R2/S2 = P ± 0.618×Range, R3/S3 = P ± 1.0×Range.", "Confluence of 0.618 with prior resistance-turned-support or EMA 200 creates high-conviction setups.", "Place stops beyond 0.786 / S3 rather than directly on 0.618 to survive routine liquidity sweeps."]),
         ("피보나치 되돌림(0.382 · 0.618 골든포켓) · 목표가 계산 데스크", "피보나치 되돌림", "0.618 골든포켓",
          "피보나치 피벗 공식을 기본 적용해 0.382/0.618 핵심 지지와 1.0 확장 저항 목표가를 즉시 계산합니다.",
          "피보나치 0.382 및 0.618 골든포켓은 암호화폐 스윙 매매에서 가장 많은 지정가 매수벽이 몰리는 구간입니다.",
          ["아래 계산기에 Fibonacci 공식이 기본 선택되어 ±0.382(R1/S1)·±0.618(R2/S2)·±1.0(R3/S3)이 즉시 산출됩니다.", "0.618 지지선과 이전 고점·EMA 200이 겹치면 신뢰도가 크게 높아집니다.", "손절선은 0.618 바로 아래가 아닌 S3 여유 구간에 두어 휩소를 피하세요."]),
         ("फिबोनाची रिट्रेसमेंट (0.382 / 0.618 गोल्डन पॉकेट) कैलकुलेटर", "फिबोनाची रिट्रेसमेंट", "0.618 गोल्डन पॉकेट",
          "प्री-सिलेक्टेड Fibonacci पिवट से 0.382 / 0.618 सपोर्ट स्तर और 1.0 एक्सटेंशन लक्ष्य तुरंत निकालें।",
          "फिबोनाची 0.382 और 0.618 गोल्डन पॉकेट क्रिप्टो स्विंग ऑर्डरबुक के सबसे लोकप्रिय स्तर हैं, जहाँ मजबूत ट्रेंड पुलबैक के बाद बाउंस लेते हैं।",
          ["नीचे Fibonacci पिवट सक्रिय है: R1/S1 = ±0.382×रेंज, R2/S2 = ±0.618×रेंज और R3/S3 = ±1.0×रेंज।", "0.618 स्तर पर EMA 200 या पूर्व सपोर्ट का संगम उच्च सटीकता देता है।", "लिक्विडिटी स्वीप से बचने के लिए स्टॉप-लॉस S3 के बाहर रखें।"])),
    ]

    for slug, ind_name, method, asset, rsi, bbp, macd, ema, m1v, m1d, m1t, m2v, m2d, m3v, m3d, m4v, m4d, rad, zh_t, en_t, ko_t, hi_t in tv_specs:
        idx += 1
        metrics = [
            m("核心参数 / 结构", "Core Formula", "핵심 공식", "मुख्य सूत्र", m1v, m1d, m1t,
              f"{ind_name} 标准加密周期参数", f"Standard crypto setting for {ind_name}", f"{ind_name} 표준 크립토 설정", f"{ind_name} मानक क्रिप्टो सेटिंग"),
            m("最佳适用周期", "Optimal Regime", "최적 국면", "श्रेष्ठ समय-सीमा", m2v, m2d, "neutral",
              "避开极低周期噪声，提升信号信噪比", "Higher timeframes cut noise and fakeouts", "상위 타임프레임에서 노이즈 최소화", "उच्च टाइमफ्रेम से फेकआउट घटता है"),
            m("策略风险收益", "Execution Edge", "손익비 목표", "रिस्क-रिवॉर्ड", m3v, m3d, "emerald",
              "结合 Pivot 止损位严格执行不低于 2× 盈亏比", "Enforce ≥2× R:R anchored to S1/R1 levels", "S1/R1 기준 2배 이상 손익비 준수", "S1/R1 के साथ ≥2× R:R अनुशासन"),
            m("验证与联动", "Confirmation", "검증 연계", "पुष्टि लिंक", m4v, m4d, "emerald",
              "配合 0-KYC 链上永续合约设定限价单与止损", "Execute cleanly on 0-KYC Hyperliquid perps", "무KYC 선물 지정가·손절과 즉시 연계", "0-KYC पर्प्स पर लिमिट ऑर्डर निष्पादन"),
        ]
        radar = [
            r("趋势准确度", "Trend Accuracy", "추세 정확도", "ट्रेंड सटीकता", rad[0], 66),
            r("反转灵敏度", "Reversal Speed", "반전 민감도", "रिवर्सल गति", rad[1], 64),
            r("抗震荡磨损", "Chop Resistance", "횡보 내성", "चॉप प्रतिरोध", rad[2], 60),
            r("止损明确度", "Stop Clarity", "손절 명확성", "स्टॉप स्पष्टता", rad[3], 66),
            r("永续适配度", "Perp Utility", "선물 활용도", "पर्प उपयोगिता", rad[4], 70),
        ]
        items.append({
            "productSlug": "tradingview-signals",
            "entitySlug": slug,
            "index": idx,
            "ctaRoute": "perp",
            "ctaUrl": cta("perp"),
            "keywords": [ind_name, "TradingView crypto signals", "pivot calculator", slug, "0-KYC perps"],
            "preset": {"tvMethod": method, "tvAssetSym": asset, "tvRsi": rsi, "tvBbPct": bbp, "tvMacdHist": macd, "tvEmaAbove": ema},
            "metrics": metrics,
            "radar": radar,
            "locales": {
                "zh": {
                    "title": zh_t[0], "shortTitle": zh_t[1], "badge": zh_t[2], "tagline": zh_t[3], "directAnswer": zh_t[4],
                    "keyTakeaways": zh_t[5],
                    "methodologyNote": f"下方工作台已预填 {ind_name} 典型场景参数（{asset} / {method.upper()} 算法），可直接修改 H/L/C 与指标滑块实时验证。",
                    "ctaLabel": "用算出的关键价位去 AiLGNS 0-KYC 永续挂单",
                    "ctaNote": "直连 Hyperliquid 非托管链上永续，免 KYC 按 R1–R3 / S1–S3 精准挂限价与止损。",
                    "faqs": [
                        [f"{ind_name} 在加密货币 24/7 市场中最容易失效的场景是什么？", "在重大宏观数据（CPI/FOMC）发布前后的流动性真空期及极低 1m–5m 周期最易出现插针假信号，建议优先在 1H/4H/1D 图表确认。"],
                        [f"如何把 {ind_name} 与下方枢轴点 R1–R3 / S1–S3 结合使用？", "用指标判断方向与动能强弱，用枢轴点确定具体挂单入场价、止损线（如 S1/S2 下方）与分批止盈目标（R1/R2），实现全流程量化纪律。"],
                        ["算完关键支撑阻力位后在哪里低费率执行链上永续合约？", "前往 AiLGNS 0-KYC 永续专区（https://ailgns.dev/?from=anubispulse#/perp），连接钱包直接操作 Hyperliquid 深度订单簿。"],
                    ],
                },
                "en": {
                    "title": en_t[0], "shortTitle": en_t[1], "badge": en_t[2], "tagline": en_t[3], "directAnswer": en_t[4],
                    "keyTakeaways": en_t[5],
                    "methodologyNote": f"Pre-loaded with {ind_name} defaults ({asset} / {method.upper()} pivots); edit OHLC or oscillator sliders below live.",
                    "ctaLabel": "Execute Technical Levels on AiLGNS 0-KYC Perps",
                    "ctaNote": "Place limit entries and hard stops directly on non-custodial Hyperliquid perps.",
                    "faqs": [
                        [f"When does {ind_name} produce the most false signals in crypto?", "During macro news spikes (CPI/FOMC) and noisy 1m–5m timeframes; filtering with 1H/4H/1D closes drastically improves accuracy."],
                        [f"How do I pair {ind_name} with the Pivot R1–R3 / S1–S3 ladder below?", "Use the indicator for directional bias and the Pivot ladder for exact entries, stop placement, and R:R targets."],
                        ["Where can I trade these levels without centralized KYC?", "Open https://ailgns.dev/?from=anubispulse#/perp for non-custodial Hyperliquid perpetual orderbooks."],
                    ],
                },
                "ko": {
                    "title": ko_t[0], "shortTitle": ko_t[1], "badge": ko_t[2], "tagline": ko_t[3], "directAnswer": ko_t[4],
                    "keyTakeaways": ko_t[5],
                    "methodologyNote": f"{ind_name}({asset} · {method.upper()}) 기본값이 적용되어 있으며 OHLC와 슬라이더를 자유롭게 조정할 수 있습니다.",
                    "ctaLabel": "AiLGNS 무KYC 선물에서 산출 가격 바로 적용",
                    "ctaNote": "Hyperliquid 비수탁 오더북에 R1–R3 / S1–S3 지정가와 손절을 직접 설정하세요.",
                    "faqs": [
                        [f"{ind_name} 신호가 가장 잘 틀리는 구간은?", "CPI·FOMC 발표 직전과 1분~5분 초단기 봉에서 휩소가 많으므로 1H·4H·일봉 종가 확인이 필수입니다."],
                        [f"{ind_name}와 아래 피벗 R1–R3 / S1–S3를 어떻게 결합하나요?", "지표로 추세 방향을 판별하고 피벗으로 진입가·손절선·목표가를 객관화하면 매매 일관성이 높아집니다."],
                        ["KYC 없이 무기한 선물 지정가를 실행하려면?", "ailgns.dev/?from=anubispulse#/perp에서 지갑 연결로 Hyperliquid 온체인 선물을 이용하세요."],
                    ],
                },
                "hi": {
                    "title": hi_t[0], "shortTitle": hi_t[1], "badge": hi_t[2], "tagline": hi_t[3], "directAnswer": hi_t[4],
                    "keyTakeaways": hi_t[5],
                    "methodologyNote": f"{ind_name} ({asset} / {method.upper()}) प्रीसेट लोड है; नीचे OHLC और स्लाइडर बदलकर तुरंत गणना करें।",
                    "ctaLabel": "AiLGNS 0-KYC पर्प्स पर स्तर लागू करें",
                    "ctaNote": "Hyperliquid नॉन-कस्टोडियल ऑर्डरबुक पर बिना KYC लिमिट और स्टॉप-लॉस लगाएं।",
                    "faqs": [
                        [f"क्रिप्टो में {ind_name} सबसे ज़्यादा फेक सिग्नल कब देता है?", "CPI/FOMC खबरों और 1m–5m छोटे टाइमफ्रेम पर; 1H/4H/1D क्लोज़ से सटीकता बहुत बढ़ती है।"],
                        [f"{ind_name} को नीचे दिए Pivot R1–R3 / S1–S3 के साथ कैसे जोड़ें?", "दिशा के लिए इंडिकेटर और सटीक एंट्री, स्टॉप व टारगेट के लिए पिवट स्तरों का उपयोग करें।"],
                        ["बिना KYC के इन स्तरों पर पर्प ट्रेड कहां करें?", "https://ailgns.dev/?from=anubispulse#/perp पर नॉन-कस्टोडियल Hyperliquid पर्प्स खोलें।"],
                    ],
                },
            },
        })

    # =========================================================================
    # 7. ARTEMIS-CHAINS (8 entities -> #/scan)
    # =========================================================================
    art_specs = [
        ("ethereum-fundamentals", "ethereum", "anubis", "EVM L1", "tvlUsd", "Ethereum", "ETH", "$64.2B", "448K DAA", "$1.85", "+$1.42B 30D", [99, 64, 52, 98, 96]),
        ("solana-fundamentals", "solana", "ethereum", "Non-EVM", "daa", "Solana", "SOL", "$9.40B", "4.12M DAA", "$0.002", "+$890M 30D", [88, 99, 98, 91, 90]),
        ("base-fundamentals", "base", "arbitrum", "EVM L2", "daa", "Base", "OP Stack", "$3.85B", "1.28M DAA", "$0.005", "+$615M 30D", [84, 91, 96, 86, 88]),
        ("arbitrum-fundamentals", "arbitrum", "base", "EVM L2", "tvlUsd", "Arbitrum One", "ARB", "$3.28B", "540K DAA", "$0.012", "+$410M 30D", [87, 86, 93, 90, 89]),
        ("polygon-fundamentals", "polygon", "anubis", "EVM L1", "stableFlow30d", "Polygon PoS", "POL", "$1.12B", "615K DAA", "$0.008", "+$185M 30D", [80, 82, 94, 86, 84]),
        ("bnb-chain-fundamentals", "bsc", "anubis", "EVM L1", "daa", "BNB Chain", "BNB", "$5.45B", "1.09M DAA", "$0.040", "+$320M 30D", [86, 88, 88, 85, 86]),
        ("tron-stablecoin-rail", "tron", "ethereum", "Non-EVM", "stableFlow30d", "Tron (TRC-20)", "TRX", "$7.80B", "2.35M DAA", "$0.35", "+$2.15B 30D", [84, 94, 78, 99, 76]),
        ("anubis-6714-fundamentals", "anubis", "ethereum", "EVM L1", "gasUsd", "Anubis Chain (6714)", "DAI Gas", "$201.2M", "94.2K DAA", "$0.004", "+$38.6M 30D", [86, 90, 97, 89, 95]),
    ]

    for slug, cA, cB, arch, sby, cname, csym, tvl_v, daa_v, gas_v, sf_v, rad in art_specs:
        idx += 1
        is_anubis = cA == "anubis"
        metrics = [
            m("DeFi 总锁仓 TVL", "DeFi TVL", "DeFi TVL", "DeFi TVL", tvl_v, cname, "emerald",
              f"{cname} 核心链上协议与流动池沉淀规模", f"Core DeFi & pool liquidity locked on {cname}", f"{cname} 핵심 디파이·풀 예치 규모", f"{cname} मुख्य DeFi व पूल लिक्विडिटी"),
            m("日活跃地址 DAA", "Daily Active Addr", "일일 활성 주소", "दैनिक सक्रिय पते", daa_v, arch, "neutral",
              f"{cname} 链上真实交互钱包活跃基准", f"Benchmark daily active wallets on {cname}", f"{cname} 일일 활성 지갑 벤치마크", f"{cname} दैनिक सक्रिय वॉलेट बेंचमार्क"),
            m("单笔中位 Gas", "Median Tx Gas", "평균 가스비", "औसत गैस शुल्क", gas_v, csym, "emerald" if gas_v in ("$0.002", "$0.004", "$0.005", "$0.008", "$0.012") else "amber",
              f"{cname} 标准转账/合约交互成本基准", f"Typical user transaction fee on {cname}", f"{cname} 표준 트랜잭션 수수료 기준", f"{cname} मानक लेनदेन गैस लागत"),
            m("30D 稳定币净流", "30D Stable Flow", "30일 스테이블 순유입", "30D स्टेबल फ्लो", sf_v, "Net Inflow", "emerald",
              f"衡量 {cname} 外部美元资金真实净流入动能", f"Net 30-day stablecoin inflows into {cname}", f"{cname} 30일 스테이블코인 순유입", f"{cname} में 30D नेट स्टेबलकॉइन प्रवाह"),
        ]
        radar = [
            r("安全与 TVL", "Security & TVL", "보안 · TVL", "सुरक्षा व TVL", rad[0], 68),
            r("吞吐与活跃", "Speed & DAA", "속도 · 활성도", "गति व DAA", rad[1], 65),
            r("低 Gas 优势", "Fee Efficiency", "가스 효율", "गैस दक्षता", rad[2], 64),
            r("稳定币承载", "Stablecoin Rail", "스테이블 결제망", "स्टेबलकॉइन रेल", rad[3], 66),
            r("跨链协同度", "Ecosystem Fit", "생태 연계성", "इकोसिस्टम फिट", rad[4], 65),
        ]
        items.append({
            "productSlug": "artemis-chains",
            "entitySlug": slug,
            "index": idx,
            "ctaRoute": "scan",
            "ctaUrl": cta("scan"),
            "keywords": [f"{cname} fundamentals", f"{cname} DAA TVL gas", "Artemis chain metrics", slug, "Anubis 6714 explorer"],
            "preset": {"chainA": cA, "chainB": cB, "chainArch": "all", "chainSortBy": sby},
            "metrics": metrics,
            "radar": radar,
            "locales": {
                "zh": {
                    "title": f"{cname} 公链深度基本面（日活 DAA / Gas / 稳定币流 / TVL）对比台",
                    "shortTitle": f"{cname} 基本面",
                    "badge": f"{arch} · {csym}",
                    "tagline": f"量化对比 {cname}（TVL {tvl_v} / {daa_v} / Gas {gas_v}）与 Anubis 6714 等主流公链的真实使用率与 100 笔交易成本差。",
                    "directAnswer": f"{cname} 属于 {arch} 架构，当前基准 DeFi TVL {tvl_v}、日活地址 {daa_v}、单笔中位 Gas {gas_v}、30 日稳定币净流 {sf_v}。下方 1v1 对比器已默认载入 {cname}，可一键测算批量交易成本并跳转 AiLGNS Anubis 6714 中文账本只读查验链上状态。",
                    "keyTakeaways": [
                        f"衡量 {cname} 真实增长看三大硬指标：30D 稳定币净流（{sf_v}）、日活地址留存（{daa_v}）与单笔手续费经济性（{gas_v}）。",
                        "使用下方双链 1v1 成本对比器输入你的高频交互笔数，直观测算不同公链的年度 Gas 账单差额。",
                        "在 Anubis Chain（ID 6714）核查区块、地址余额或跨链到账，统一使用自带中文账本（ailgns.dev/?from=anubispulse#/scan）。" if not is_anubis else "Anubis 6714 采用原生 DAI 做 Gas（约 $0.004/笔）并承载 $201M+ 核心池，所有链上流水均可在 AiLGNS 中文账本实时核验。",
                    ],
                    "methodologyNote": f"1v1 对比器已默认将公链 A 设为 {cname}，并在全表按 {sby} 排序便于横向核验。",
                    "ctaLabel": "前往 AiLGNS Anubis 6714 中文账本 (#/scan)",
                    "ctaNote": "免连钱包实时只读查询 Anubis 6714 区块、地址、合约源码与大额交易明细。",
                    "faqs": [
                        [f"评估 {cname} 公链基本面时为什么不能只看 TVL？", "TVL 容易随币价涨跌与短期挖矿补贴虚高；把 TVL 与 30D 稳定币净流、日活地址 DAA 及真实手续费交叉核对，才能看出可持续采用率。"],
                        [f"{cname} 与 Anubis Chain (6714) 在 Gas 机制上有何区别？", f"{cname} 单笔中位 Gas 约 {gas_v}（以 {csym} 计价）；而 Anubis 6714 直接以原生 DAI 付 Gas（约 $0.004/笔），无需担心波动币做燃料的汇率风险。"],
                        ["如何安全核查 Anubis 6714 与跨链桥接后的交易状态？", "直接打开 AiLGNS 自带中文账本（https://ailgns.dev/?from=anubispulse#/scan）粘贴钱包或交易哈希即可实时只读查验，绝不使用来历不明的仿冒浏览器。"],
                    ],
                },
                "en": {
                    "title": f"{cname} Chain Fundamentals — DAA, Gas, TVL & Stablecoin Flow Comparator",
                    "shortTitle": f"{cname} Fundamentals",
                    "badge": f"{arch} · {csym}",
                    "tagline": f"Benchmark {cname} ({tvl_v} TVL, {daa_v}, {gas_v} median gas, {sf_v} stablecoin flow) head-to-head against peer L1/L2s and Anubis 6714.",
                    "directAnswer": f"{cname} ({arch}) posts benchmark fundamentals of {tvl_v} DeFi TVL, {daa_v}, {gas_v} median gas, and {sf_v} 30-day net stablecoin flow. The head-to-head comparator below pre-selects {cname} for batch gas modeling alongside Anubis 6714 explorer verification.",
                    "keyTakeaways": [
                        f"Validate {cname} adoption through three durable metrics: 30D stablecoin inflows ({sf_v}), active addresses ({daa_v}), and median gas ({gas_v}).",
                        "Model 100–10,000 transaction gas bills head-to-head in the comparator below to quantify real execution overhead.",
                        "Audit Anubis Chain (6714) blocks, pools, and wallet history read-only via ailgns.dev/?from=anubispulse#/scan.",
                    ],
                    "methodologyNote": f"Pre-configured with Chain A = {cname} and full multi-chain comparison table sortable across DAA, TPS, gas, and TVL.",
                    "ctaLabel": "Inspect Live Telemetry on AiLGNS Explorer (#/scan)",
                    "ctaNote": "Read-only Anubis 6714 block, contract, and wallet verification—zero wallet login needed.",
                    "faqs": [
                        [f"Why isn't TVL alone enough to evaluate {cname}?", "Token price rallies inflate headline TVL; pairing TVL with 30-day stablecoin inflows and daily active wallets proves real economic usage."],
                        [f"How do {cname} gas fees compare to Anubis Chain (6714)?", f"{cname} averages {gas_v} per transaction, while Anubis 6714 settles in native DAI (~$0.004/tx) with 3-second blocks."],
                        ["Where should I verify Anubis 6714 transactions and contracts?", "Always use the built-in read-only explorer at https://ailgns.dev/?from=anubispulse#/scan."],
                    ],
                },
                "ko": {
                    "title": f"{cname} 메인넷 펀더멘털(DAA · 가스비 · TVL · 스테이블 순유입) 비교 분석",
                    "shortTitle": f"{cname} 펀더멘털",
                    "badge": f"{arch} · {csym}",
                    "tagline": f"{cname}(TVL {tvl_v} · {daa_v} · 가스 {gas_v})과 주요 체인·Anubis 6714의 실사용 지표를 1:1 비교합니다.",
                    "directAnswer": f"{cname}({arch})는 기준 TVL {tvl_v}, {daa_v}, 평균 가스 {gas_v}, 30일 스테이블 순유입 {sf_v}을 기록합니다. 아래 1:1 비교기에서 거래 횟수별 총 가스 비용 차이를 바로 계산하세요.",
                    "keyTakeaways": [
                        f"{cname}의 실질 성장은 30일 스테이블 순유입({sf_v})과 DAA({daa_v})로 교차 검증해야 합니다.",
                        "아래 1:1 비교기로 100~10,000건 트랜잭션 기준 실제 가스 비용을 즉시 시뮬레이션하세요.",
                        "Anubis 6714 블록·주소 확인은 ailgns.dev/?from=anubispulse#/scan 탐색기에서 읽기 전용으로 검증하세요.",
                    ],
                    "methodologyNote": f"체인 A에 {cname}가 기본 선택되어 있으며 전 체인 핵심 지표를 즉시 정렬 비교할 수 있습니다.",
                    "ctaLabel": "AiLGNS Anubis 6714 탐색기(#/scan) 열기",
                    "ctaNote": "지갑 연결 없이 블록·주소·컨트랙트 이력을 실시간 읽기 전용으로 검증합니다.",
                    "faqs": [
                        [f"{cname} 평가 시 TVL만 보면 안 되는 이유는?", "토큰 가격 상승만으로도 TVL이 커질 수 있으므로 스테이블코인 순유입과 DAA를 함께 봐야 실질 수요를 알 수 있습니다."],
                        [f"{cname}와 Anubis 6714의 가스 구조 차이는?", f"{cname} 평균 가스는 약 {gas_v}이며 Anubis 6714는 네이티브 DAI(약 $0.004)로 예측 가능한 수수료를 제공합니다."],
                        ["Anubis 6714 트랜잭션은 어디서 조회하나요?", "ailgns.dev/?from=anubispulse#/scan 공식 탐색기에서 지갑 연결 없이 확인할 수 있습니다."],
                    ],
                },
                "hi": {
                    "title": f"{cname} चेन फंडामेंटल्स — DAA, गैस, TVL और स्टेबलकॉइन फ्लो तुलना",
                    "shortTitle": f"{cname} फंडामेंटल्स",
                    "badge": f"{arch} · {csym}",
                    "tagline": f"{cname} ({tvl_v} TVL, {daa_v}, गैस {gas_v}) की प्रमुख L1/L2 और Anubis 6714 से सीधी तुलना करें।",
                    "directAnswer": f"{cname} ({arch}) का बेंचमार्क TVL {tvl_v}, {daa_v}, औसत गैस {gas_v} और 30D नेट स्टेबलकॉइन प्रवाह {sf_v} है। नीचे 1v1 तुलना टूल में कुल गैस लागत की गणना करें।",
                    "keyTakeaways": [
                        f"{cname} की वास्तविक वृद्धि 30D स्टेबलकॉइन इनफ्लो ({sf_v}) और सक्रिय पतों ({daa_v}) से सत्यापित होती है।",
                        "नीचे 1v1 टूल में 100+ लेनदेन की वास्तविक गैस बचत की तुरंत तुलना करें।",
                        "Anubis 6714 ब्लॉक और एड्रेस जांचने के लिए ailgns.dev/?from=anubispulse#/scan एक्सप्लोरर उपयोग करें।",
                    ],
                    "methodologyNote": f"Chain A में {cname} पहले से चुना गया है और सभी मुख्य चेन मेट्रिक्स सॉर्टेबल हैं।",
                    "ctaLabel": "AiLGNS Anubis 6714 एक्सप्लोरर (#/scan) खोलें",
                    "ctaNote": "बिना वॉलेट कनेक्ट किए ब्लॉक, कॉन्ट्रैक्ट और ट्रांज़ैक्शन रीड-ओनली सत्यापित करें।",
                    "faqs": [
                        [f"{cname} के विश्लेषण में केवल TVL काफी क्यों नहीं है?", "टोकन कीमत बढ़ने से TVL ऊपर दिख सकता है; असली उपयोगिता के लिए 30D स्टेबलकॉइन फ्लो और DAA ज़रूर देखें।"],
                        [f"{cname} और Anubis 6714 की गैस संरचना में क्या फर्क है?", f"{cname} पर औसत गैस {gas_v} है, जबकि Anubis 6714 नेटिव DAI (~$0.004/tx) में स्थिर शुल्क देता है।"],
                        ["Anubis 6714 ट्रांज़ैक्शन कहां सत्यापित करें?", "https://ailgns.dev/?from=anubispulse#/scan पर बिना लॉगिन पूरा विवरण देखें।"],
                    ],
                },
            },
        })

    # =========================================================================
    # 8. TOKENTERMINAL-REVENUE (8 entities -> #/funds)
    # =========================================================================
    tt_specs = [
        ("tether-revenue", "tether", "Stablecoin", "Tether (USDT)", "USDT", 142100, 6840, 95, 0, "$570M/mo", "$6.84B Ann.", "95%+", "T-Bill Spread", "20.8× P/S", "Cash-Flow King", [99, 98, 96, 84, 72]),
        ("circle-revenue", "circle", "Stablecoin", "Circle (USDC)", "USDC", 46900, 1980, 50, 0, "$165M/mo", "$1.98B Ann.", "50%", "Partner Rev Share", "23.7× P/S", "Regulated Rail", [94, 90, 84, 95, 76]),
        ("uniswap-fees", "uniswap", "DEX", "Uniswap", "UNI", 13900, 1128, 17, 40, "$94M/mo", "$1.13B Fees", "17%", "LP-First Model", "12.3× P/F", "Fee Switch Watch", [96, 78, 68, 94, 88]),
        ("aave-revenue", "aave", "Lending", "Aave", "AAVE", 5100, 648, 33, 60, "$54M/mo", "$648M Fees", "33%", "Interest Spread", "23.6× P/S", "Buyback Engine", [92, 90, 86, 95, 91]),
        ("lido-revenue", "lido", "Staking", "Lido", "LDO", 1850, 980, 10, 0, "$81.7M/mo", "$980M Staking", "10%", "10% Split (5/5)", "18.9× P/S", "ETH LST Moat", [95, 86, 70, 92, 82]),
        ("hyperliquid-revenue", "hyperliquid", "Perps", "Hyperliquid", "HYPE", 21400, 936, 92, 92, "$78M/mo", "$936M Fees", "92%", "Assistance Buyback", "24.8× P/S", "0-KYC Perp Leader", [93, 97, 98, 86, 96]),
        ("raydium-fees", "raydium", "DEX", "Raydium", "RAY", 2850, 1032, 16, 75, "$86M/mo", "$1.03B Fees", "16%", "12% Buyback Pool", "17.0× P/S", "Solana Vol Engine", [89, 88, 84, 82, 92]),
        ("jito-mev-fees", "jito", "Staking", "Jito MEV", "JTO", 3100, 864, 15, 35, "$72M/mo", "$864M Tips", "15%", "MEV Tip Capture", "23.9× P/S", "Solana MEV Infra", [90, 91, 82, 84, 89]),
    ]

    for slug, pid, sec, pname, ptick, fdvM, annFeesM, takePct, holdPct, fee_v, fee_d, take_v, take_d, ps_v, ps_d, rad in tt_specs:
        idx += 1
        annRevM = annFeesM * (takePct / 100.0)
        pf = fdvM / max(1, annFeesM)
        ps = fdvM / max(1, annRevM)
        ry = (annRevM * (holdPct / 100.0) / max(1, fdvM)) * 100.0
        metrics = [
            m("月度总手续费", "30D Gross Fees", "30일 총수수료", "30D कुल शुल्क", fee_v, fee_d, "emerald",
              f"{pname} 用户端真实付费规模基准", f"Gross user fees generated across {pname}", f"{pname} 사용자 지불 총수수료", f"{pname} कुल यूज़र फीस आय"),
            m("协议净留存率", "Take Rate", "프로토콜 귀속률", "प्रोटोकॉल टेक रेट", take_v, take_d, "neutral",
              "协议国库/回购留存占总手续费比例", "Share of gross fees retained as protocol revenue", "총수수료 중 프로토콜 순매출 비중", "कुल शुल्क का प्रोटोकॉल राजस्व हिस्सा"),
            m("估值倍数 (P/F · P/S)", "Valuation Multiple", "밸류에이션 배수", "मूल्यांकन गुणक", ps_v, f"P/F {pf:.1f}×", "emerald" if ps <= 25 else "amber",
              f"按 FDV ${fdvM:,.0f}M 折算年化现金流估值", f"Annualized multiple on ${fdvM:,.0f}M FDV", f"FDV ${fdvM:,.0f}M 기준 연환산 배수", f"${fdvM:,.0f}M FDV पर वार्षिक गुणक"),
            m("隐含真实收益", "Implied Real Yield", "내재 실질수익률", "अंतर्निहित रियल यील्ड", f"{ry:.2f}%", f"{holdPct}% Share", "emerald" if ry >= 2 else "neutral",
              "按回购/质押分红比测算代币持有人真实现金收益率", "Estimated holder cash yield from buybacks/staking", "바이백·분배 비중 기준 홀더 실질수익률", "बायबैक/स्टेकिंग से होल्डर कैश यील्ड"),
        ]
        radar = [
            r("创收体量", "Fee Scale", "수수료 규모", "फीस पैमाना", rad[0], 64),
            r("留存效率", "Take-Rate Margin", "매출 마진", "रेवेन्यू मार्जिन", rad[1], 62),
            r("回购与分红", "Holder Accrual", "홀더 가치환원", "होल्डर रिटर्न", rad[2], 58),
            r("周期韧性", "Cycle Durability", "사이클 내구성", "साइकिल टिकाऊपन", rad[3], 64),
            r("估值性价比", "Multiple Value", "밸류 매력도", "मूल्यांकन मूल्य", rad[4], 62),
        ]
        items.append({
            "productSlug": "tokenterminal-revenue",
            "entitySlug": slug,
            "index": idx,
            "ctaRoute": "funds",
            "ctaUrl": cta("funds"),
            "keywords": [f"{pname} revenue", f"{pname} fees", f"{ptick} P/S ratio", "Token Terminal", "crypto real yield"],
            "preset": {"ttSector": "all", "ttProtocolId": pid, "ttFdvM": fdvM, "ttAnnFeesM": annFeesM, "ttTakeRatePct": takePct, "ttHolderSharePct": holdPct},
            "metrics": metrics,
            "radar": radar,
            "locales": {
                "zh": {
                    "title": f"{pname} 协议手续费收入、P/F · P/S 估值倍数与真实收益拆解",
                    "shortTitle": f"{pname} 营收估值",
                    "badge": f"{sec} · {ptick}",
                    "tagline": f"深度对比 {pname}（月费 {fee_v} / 留存率 {take_v} / {ps_v}）在 Web3 现金流榜单中的估值位置与持有人真实收益率。",
                    "directAnswer": f"{pname} 属于 {sec} 赛道头部现金流协议，基准月度手续费约 {fee_v}（年化 ${annFeesM:,}M）、协议留存率 {take_v}，对应约 {pf:.1f}× P/F 与 {ps:.1f}× P/S 倍数。下方估值器已预载 {pname} 财务参数，支持一键压力测试回购分红比并跳转 AiLGNS 生态基金。",
                    "keyTakeaways": [
                        f"区分总手续费（${annFeesM:,}M/年）与协议净收入（${annRevM:.0f}M/年）：留存率越高，协议越能直接支撑回购或国库复利。",
                        f"在下方滑动「代币质押/回购分红比」，测算如果 {pname} 提高价值捕获比例，隐含 Real Yield APR 会跃升至何种水平。",
                        "将 Web3 现金牛协议与 Anubis 6714 核心收益组合对照，可前往 AiLGNS 生态基金专区（#/funds）一站式查看。",
                    ],
                    "methodologyNote": f"估值测算器已预载 {pname}（FDV ${fdvM:,}M、年化费 ${annFeesM:,}M、留存 {takePct}%、分红 {holdPct}%），点击上表任意协议可即时切换对照。",
                    "ctaLabel": "前往 AiLGNS 生态基金与组合收益 (#/funds)",
                    "ctaNote": "结合高现金流加密资产与 Anubis 6714 非托管收益策略，透明核验每一笔链上回报。",
                    "faqs": [
                        [f"{pname} 的 P/F（市费率）与 P/S（市销率）核心区别是什么？", "P/F = FDV ÷ 年化总手续费（含给 LP、验证者或存款人的全部费用）；P/S = FDV ÷ 年化协议净收入（仅计协议国库或代币持有人真实留存部分）。"],
                        [f"如何判断 {pname} 当前 {ps:.1f}× P/S 是低估还是溢价？", "通常成熟 DeFi 协议 P/S ≤ 12× 处于深度价值现金牛区，12–30× 为合理成长区间，高于 30× 则需要强劲的交易量或费用开关增速来消化估值。"],
                        [f"为什么 {pname} 总手续费很高，但代币隐含真实收益率可能低于预期？", "若协议将大部分手续费分给 LP/验证者（Take Rate 偏低），或未启动代币回购销毁与质押分红，现金流便无法直接传导至二级市场代币。"],
                    ],
                },
                "en": {
                    "title": f"{pname} Protocol Fees, P/F & P/S Valuation & Real-Yield Breakdown",
                    "shortTitle": f"{pname} Revenue",
                    "badge": f"{sec} · {ptick}",
                    "tagline": f"Analyze {pname} ({fee_v} monthly fees, {take_v} take rate, {ps_v}) against top Web3 cashflow protocols and stress-test real yield.",
                    "directAnswer": f"{pname} leads the {sec} sector with roughly {fee_v} in monthly gross fees (${annFeesM:,}M annualized) and a {take_v} protocol take rate—implying {pf:.1f}× P/F and {ps:.1f}× P/S multiples. The calculator below is pre-loaded with {pname}'s financials for live sensitivity testing.",
                    "keyTakeaways": [
                        f"Separate gross user fees (${annFeesM:,}M/yr) from net protocol revenue (${annRevM:.0f}M/yr) to judge true value accrual.",
                        f"Adjust the Holder Buyback/Yield Share slider below to model {pname}'s implied Real Yield APR under different fee-switch scenarios.",
                        "Compare bluechip Web3 cashflows against Anubis 6714 yield strategies on AiLGNS Funds (#/funds).",
                    ],
                    "methodologyNote": f"Pre-filled with {pname} (FDV ${fdvM:,}M, Ann. Fees ${annFeesM:,}M, Take Rate {takePct}%, Holder Share {holdPct}%).",
                    "ctaLabel": "Explore AiLGNS Ecosystem Funds (#/funds)",
                    "ctaNote": "Pair fundamental Web3 cashflow research with non-custodial portfolio strategies on ailgns.dev.",
                    "faqs": [
                        [f"What is the difference between P/F and P/S for {pname}?", "P/F divides FDV by total gross fees paid by users (including LPs/validators), whereas P/S divides FDV by net revenue retained by the protocol or token holders."],
                        [f"Is {ps:.1f}× P/S attractive for {pname}?", "In Web3, ≤12× P/S marks deep cash-cow value, 12–30× represents fair growth valuation, and >30× prices in rapid fee expansion or buyback catalysts."],
                        ["Why can high gross fees still translate to low token real yield?", "If take-rates are low or treasury earnings are not routed into buybacks/staking payouts, gross protocol volume does not directly accrue to holders."],
                    ],
                },
                "ko": {
                    "title": f"{pname} 프로토콜 수수료 매출 · P/F · P/S 밸류에이션 · 실질수익률 분석",
                    "shortTitle": f"{pname} 매출 분석",
                    "badge": f"{sec} · {ptick}",
                    "tagline": f"{pname}(월 수수료 {fee_v} · 귀속률 {take_v} · {ps_v})의 현금흐름 위치와 홀더 실질수익률을 계산합니다.",
                    "directAnswer": f"{pname}({sec})는 월 약 {fee_v}(연 ${annFeesM:,}M) 수수료와 {take_v} 귀속률을 기록하며 {pf:.1f}배 P/F, {ps:.1f}배 P/S 수준입니다. 아래 밸류에이션 계산기에 {pname} 수치가 사전 입력되어 있습니다.",
                    "keyTakeaways": [
                        f"총수수료(${annFeesM:,}M)와 프로토콜 순매출(${annRevM:.0f}M)을 구분해 실질 가치 포착력을 점검하세요.",
                        "아래 바이백·분배 슬라이더로 수수료 스위치 변화에 따른 내재 실질수익률(APR)을 시뮬레이션하세요.",
                        "AiLGNS 생태계 펀드(#/funds)에서 비수탁 수익 전략과 비교해 보세요.",
                    ],
                    "methodologyNote": f"{pname}(FDV ${fdvM:,}M, 연수수료 ${annFeesM:,}M, 귀속률 {takePct}%) 수치가 기본 입력되어 있습니다.",
                    "ctaLabel": "AiLGNS 생태계 펀드(#/funds) 살펴보기",
                    "ctaNote": "실질 현금흐름 분석과 ailgns.dev 비수탁 수익 전략을 연계하세요.",
                    "faqs": [
                        [f"{pname}에서 P/F와 P/S의 핵심 차이는?", "P/F는 총수수료 기준, P/S는 LP·검증자 몫을 제외한 프로토콜 순매출 기준 밸류에이션 배수입니다."],
                        [f"{pname}의 {ps:.1f}배 P/S는 어떤 구간인가요?", "통상 12배 이하는 저평가 현금흐름 구간, 12~30배는 적정 성장 구간, 30배 초과는 고성장 기대 프리미엄 구간입니다."],
                        ["수수료가 높아도 토큰 실질수익률이 낮을 수 있는 이유는?", "프로토콜 귀속률이 낮거나 바이백·스테이킹 분배가 없으면 매출이 토큰 홀더에게 직접 귀속되지 않기 때문입니다."],
                    ],
                },
                "hi": {
                    "title": f"{pname} प्रोटोकॉल फीस, P/F व P/S मूल्यांकन और रियल-यील्ड विश्लेषण",
                    "shortTitle": f"{pname} राजस्व",
                    "badge": f"{sec} · {ptick}",
                    "tagline": f"{pname} (मासिक फीस {fee_v}, टेक रेट {take_v}, {ps_v}) की शीर्ष Web3 कैशफ्लो प्रोटोकॉल से तुलना करें।",
                    "directAnswer": f"{pname} ({sec}) लगभग {fee_v} मासिक फीस (${annFeesM:,}M वार्षिक) और {take_v} टेक रेट के साथ {pf:.1f}× P/F और {ps:.1f}× P/S मल्टीपल पर ट्रेड करता है। नीचे कैलकुलेटर में {pname} के आंकड़े पहले से लोड हैं।",
                    "keyTakeaways": [
                        f"कुल फीस (${annFeesM:,}M) और नेट प्रोटोकॉल रेवेन्यू (${annRevM:.0f}M) को अलग समझें।",
                        "नीचे होल्डर शेयर स्लाइडर बदलकर बायबैक और फीस स्विच के असर की जांच करें।",
                        "AiLGNS इकोसिस्टम फंड्स (#/funds) के साथ अपनी यील्ड रणनीति की तुलना करें।",
                    ],
                    "methodologyNote": f"{pname} (FDV ${fdvM:,}M, वार्षिक फीस ${annFeesM:,}M, टेक रेट {takePct}%) पहले से भरा हुआ है।",
                    "ctaLabel": "AiLGNS इकोसिस्टम फंड्स (#/funds) देखें",
                    "ctaNote": "कैशफ्लो रिसर्च को ailgns.dev नॉन-कस्टोडियल पोर्टफोलियो रणनीतियों से जोड़ें।",
                    "faqs": [
                        [f"{pname} के लिए P/F और P/S में क्या अंतर है?", "P/F कुल यूज़र फीस पर आधारित है, जबकि P/S केवल प्रोटोकॉल द्वारा रखे गए नेट रेवेन्यू से FDV की तुलना करता है।"],
                        [f"क्या {ps:.1f}× P/S आकर्षक मूल्यांकन है?", "आमतौर पर ≤12× P/S वैल्यू कैश-काऊ ज़ोन, 12–30× संतुलित ग्रोथ और >30× उच्च प्रीमियम माना जाता है।"],
                        ["उच्च फीस के बावजूद रियल यील्ड कम क्यों हो सकती है?", "यदि टेक रेट कम हो या बायबैक/स्टेकिंग वितरण सक्रिय न हो, तो शुल्क सीधे होल्डर्स तक नहीं पहुंचता।"],
                    ],
                },
            },
        })

    # =========================================================================
    # 9. POLYMARKET-ODDS (7 entities -> #/topics)
    # =========================================================================
    pm_specs = [
        ("btc-price-targets", "Crypto", "btc-120k", 44, 54, 0.5, "44¢ YES", "2.27× Payout", "$42.8M", "Deepest Crypto Book", "+10.0%", "Model Edge", "0.5× Kelly", "Half-Kelly Cap", [96, 94, 88, 90, 92],
         ("比特币目标价（$120K+）预测市场隐含概率与赔率拆解", "BTC 目标价赔率", "加密旗舰盘口",
          "拆解 Polymarket 比特币年内目标价盘口隐含概率（44%）、毛赔率（2.27×）与半凯利仓位风控。")),
        ("eth-etf-staking", "Crypto", "eth-staking-etf", 67, 74, 0.5, "67¢ YES", "1.49× Payout", "$18.4M", "Event Catalyst", "+7.0%", "Policy Edge", "2027 H1", "SEC Decision Window", [88, 86, 82, 85, 89],
         ("以太坊现货 ETF 质押获批概率与赔率定价解析", "ETH ETF 质押赔率", "监管催化盘口",
          "追踪美国现货 ETH ETF 原生质押收益获批概率（67%）、盈亏比压缩风险与事件前对冲思路。")),
        ("fed-rate-cuts", "Macro", "fed-cuts", 61, 68, 0.5, "61¢ YES", "1.64× Payout", "$61.5M", "Top Macro Vol", "+7.0%", "Rate Edge", "FOMC", "FedWatch Cross-Check", [98, 95, 90, 92, 94],
         ("美联储降息路径预测市场赔率与 CME FedWatch 对照台", "美联储降息赔率", "宏观核心盘口",
          "对比链上预测市场与利率期货对美联储降息 25 bps 的实时定价差异，把握宏观流动性拐点。")),
        ("us-crypto-regulation", "Macro", "us-crypto-reg", 56, 64, 0.25, "56¢ YES", "1.79× Payout", "$12.6M", "Policy Market", "+8.0%", "Bill Progress", "0.25× Kelly", "Tail-Risk Sizing", [84, 82, 78, 86, 85],
         ("美国加密市场结构与稳定币立法预测概率解析", "美国加密立法赔率", "政策博弈盘口",
          "拆解美国国会稳定币法案与市场结构立法的链上赔率定价、时间拖延风险与 0.25× 保守凯利控仓。")),
        ("sol-etf-odds", "Crypto", "sol-etf", 39, 49, 0.5, "39¢ YES", "2.56× Payout", "$14.9M", "High Asymmetric", "+10.0%", "Inflow Edge", "2.56×", "Asymmetric Odds", [86, 88, 85, 84, 90],
         ("Solana 现货 ETF 资金净流入预测赔率与高赔付测算", "SOL ETF 赔率台", "非对称高赔率",
          "分析 Solana 现货 ETF 资金流入达标盘口（39¢ / 2.56× 毛赔率）的期望收益 EV 与凯利下注比例。")),
        ("stablecoin-marketcap", "DeFi & AI", "stablecoin-300b", 53, 62, 0.5, "53¢ YES", "1.89× Payout", "$8.4M", "Liquidity Barometer", "+9.0%", "Supply Edge", "$300B", "Macro Bull Proxy", [85, 86, 88, 87, 91],
         ("全球稳定币总市值突破 $300B 预测赔率与牛市干火药映射", "稳定币市值赔率", "资金面晴雨表",
          "将稳定币总市值突破 $300B 的链上预测盘口作为加密牛市流动性晴雨表，联动计算期望值与对冲仓位。")),
        ("kelly-sizing-guide", "all", "btc-120k", 40, 52, 0.5, "f*=(p-c)/(1-c)", "Binary Kelly", "0.25×–0.5×", "Fractional Rule", "EV = p - c", "Positive Edge Only", "Max 50%", "Hard Ruin Cap", [95, 96, 98, 94, 97],
         ("预测市场凯利公式（Kelly Criterion）与正期望值仓位风控全指南", "凯利仓位风控指南", "量化资金管理",
          "系统拆解二元预测合约 f* = (p − c) / (1 − c) 数学推导、为何实盘坚持半凯利（0.5×）以及避开负 EV 陷阱。")),
    ]

    pm_en_map = {
        "btc-price-targets": ("Bitcoin ($120K+) Price Target Prediction Odds & Kelly Breakdown", "BTC Target Odds", "Flagship Crypto Book", "Analyze Polymarket's 44¢ Bitcoin target contract (2.27× gross payout), implied probability vs options, and Half-Kelly sizing."),
        "eth-etf-staking": ("Ethereum Spot ETF Staking Approval Odds & Catalyst Desk", "ETH ETF Staking", "Regulatory Catalyst", "Evaluate the 67¢ implied probability for US Spot ETH ETF staking approval, payoff compression, and pre-decision risk."),
        "fed-rate-cuts": ("Fed Rate Cut Prediction Market Odds vs CME FedWatch", "Fed Rate Cut Odds", "Top Macro Book", "Compare on-chain 61¢ Fed rate-cut pricing against interest-rate futures to anticipate crypto macro liquidity turns."),
        "us-crypto-regulation": ("US Crypto Market Structure & Stablecoin Bill Odds Desk", "US Crypto Bill Odds", "Policy Market", "Price legislative milestones, calendar slippage risk, and conservative Quarter-Kelly sizing on US crypto regulation."),
        "sol-etf-odds": ("Solana (SOL) Spot ETF Inflow Odds & Asymmetric Payoff Desk", "SOL ETF Odds", "2.56× Asymmetric", "Model expected value (EV) and Kelly allocation for Solana ETF net-inflow markets priced at 39¢ (2.56× gross payout)."),
        "stablecoin-marketcap": ("Global Stablecoin $300B Market Cap Odds & Liquidity Proxy", "Stablecoin $300B Odds", "Liquidity Proxy", "Use the $300B stablecoin supply contract as an on-chain proxy for crypto bull-market inflows and hedge sizing."),
        "kelly-sizing-guide": ("Prediction Market Kelly Criterion & Expected Value (EV) Guide", "Kelly Sizing Guide", "Bankroll Math", "Master binary Kelly sizing f* = (p − c)/(1 − c), fractional 0.25×/0.5× risk control, and positive-EV discipline."),
    }
    pm_ko_map = {
        "btc-price-targets": ("비트코인($120K+) 목표가 예측시장 배당 · 켈리 비중 분석", "BTC 목표가 배당", "대표 크립토 마켓", "Polymarket BTC $120K(44¢·2.27배) 내재 확률과 반켈리(0.5×) 적정 베팅 비중을 계산합니다."),
        "eth-etf-staking": ("이더리움 현물 ETF 스테이킹 승인 예측 확률 · 촉매 분석", "ETH ETF 스테이킹", "규제 촉매 마켓", "미국 ETH 현물 ETF 스테이킹 승인 확률(67¢)과 이벤트 전후 손익비 압축을 점검합니다."),
        "fed-rate-cuts": ("연준(Fed) 금리 인하 예측시장 배당 · 거시 유동성 대조", "연준 금리 배당", "핵심 거시 마켓", "온체인 금리 인하 확률(61¢)과 거시 유동성 전환 시점을 교차 검증합니다."),
        "us-crypto-regulation": ("미국 암호화폐 시장구조 · 스테이블코인 법안 통과 확률 분석", "미국 크립토 법안", "정책 이벤트", "입법 지연 리스크를 반영한 미국 크립토 법안 배당(56¢)과 0.25× 보수적 켈리 관리."),
        "sol-etf-odds": ("솔라나(SOL) 현물 ETF 순유입 예측 배당 · 비대칭 손익 계산", "SOL ETF 배당", "2.56배 비대칭", "39¢(2.56배) 솔라나 ETF 자금 유입 예측 마켓의 기대값(EV)과 켈리 비중을 산출합니다."),
        "stablecoin-marketcap": ("글로벌 스테이블코인 시총 $300B 돌파 예측 · 유동성 지표", "스테이블 $300B", "유동성 바로미터", "스테이블코인 $300B 돌파 배당(53¢)으로 강세장 자금 유입 확률을 정량화합니다."),
        "kelly-sizing-guide": ("예측시장 켈리 공식(Kelly Criterion) · 기대값(EV) 자금관리 가이드", "켈리 자금관리", "정량 비중 공식", "이진 예측 계약 공식 f*=(p−c)/(1−c)과 파산 방지를 위한 0.25×/0.5× 분할 켈리 원칙."),
    }
    pm_hi_map = {
        "btc-price-targets": ("बिटकॉइन ($120K+) टारगेट प्रेडिक्शन ऑड्स और केली साइज़िंग", "BTC टारगेट ऑड्स", "फ्लैगशिप मार्केट", "Polymarket के 44¢ BTC टारगेट (2.27× पेआउट) की निहित संभावना और हाफ-केली आवंटन की गणना करें।"),
        "eth-etf-staking": ("एथेरियम स्पॉट ETF स्टेकिंग मंजूरी ऑड्स व कैटलिस्ट डेस्क", "ETH ETF स्टेकिंग", "नियामक कैटलिस्ट", "US स्पॉट ETH ETF स्टेकिंग (67¢) की निहित संभावना और इवेंट जोखिम का विश्लेषण करें।"),
        "fed-rate-cuts": ("फेडरल रिज़र्व दर कटौती प्रेडिक्शन ऑड्स और मैक्रो लिक्विडिटी", "फेड दर कटौती ऑड्स", "शीर्ष मैक्रो बुक", "61¢ फेड कटौती ऑड्स की मैक्रो लिक्विडिटी और क्रिप्टो साइकिल से तुलना करें।"),
        "us-crypto-regulation": ("अमेरिकी क्रिप्टो व स्टेबलकॉइन कानून प्रेडिक्शन ऑड्स विश्लेषण", "US क्रिप्टो बिल ऑड्स", "पॉलिसी मार्केट", "56¢ विधायी ऑड्स, समय देरी जोखिम और 0.25× क्वार्टर-केली सुरक्षा नियम समझें।"),
        "sol-etf-odds": ("सोलाना (SOL) स्पॉट ETF इनफ्लो ऑड्स और 2.56× पेआउट डेस्क", "SOL ETF ऑड्स", "असममित पेआउट", "39¢ (2.56×) सोलाना ETF इनफ्लो मार्केट का एक्सपेक्टेड वैल्यू (EV) और केली साइज़ निकालें।"),
        "stablecoin-marketcap": ("वैश्विक स्टेबलकॉइन $300B मार्केट कैप ऑड्स व लिक्विडिटी प्रॉक्सी", "स्टेबलकॉइन $300B", "लिक्विडिटी बैरोमीटर", "53¢ स्टेबलकॉइन $300B कॉन्ट्रैक्ट से क्रिप्टो पूंजी प्रवाह की संभावना मापें।"),
        "kelly-sizing-guide": ("प्रेडिक्शन मार्केट केली क्राइटेरियन (Kelly) और EV रिस्क गाइड", "केली साइज़िंग गाइड", "बैंकरोल गणित", "बाइनरी केली सूत्र f* = (p − c)/(1 − c) और 0.25×/0.5× सुरक्षित पोज़िशन साइज़िंग सीखें।"),
    }

    for slug, cat, mid, yesC, myP, kf, m1v, m1d, m2v, m2d, m3v, m3d, m4v, m4d, rad, zh_b in pm_specs:
        idx += 1
        en_b = pm_en_map[slug]
        ko_b = pm_ko_map[slug]
        hi_b = pm_hi_map[slug]
        c_f = yesC / 100.0
        p_f = myP / 100.0
        edge = (p_f - c_f) * 100
        mult = 1.0 / c_f
        raw_k = max(0.0, (p_f - c_f) / (1.0 - c_f)) * kf * 100
        metrics = [
            m("市场隐含概率", "Implied Odds", "시장 내재 확률", "निहित संभावना", m1v, m1d, "emerald",
              "YES 报价（美分）直接等于市场共识隐含胜率", "YES share price in cents equals market-implied probability", "YES 가격(센트)이 곧 시장 합의 확률", "YES शेयर कीमत (सेंट) बाजार संभावना दर्शाती है"),
            m("盘口成交 / 规模", "Market Depth", "거래량 / 구조", "मार्केट गहराई", m2v, m2d, "neutral",
              "深度越厚，价格发现越接近机构与聪明钱共识", "Deeper pools reflect sharper informed consensus", "유동성이 깊을수록 스마트머니 합의에 근접", "गहरी लिक्विडिटी सटीक सहमति दर्शाती है"),
            m("模型概率优势", "Probability Edge", "확률 우위(Edge)", "प्रोबैबिलिटी एज", m3v, m3d, "emerald",
              "只有主观真实胜率 > 市场报价才具备正期望值 EV", "Positive EV exists only when true probability > price", "주관 승률이 시장가보다 높을 때만 양(+)의 기대값", "सच्ची संभावना > कीमत होने पर ही सकारात्मक EV"),
            m("风控凯利纪律", "Kelly Discipline", "켈리 자금관리", "केली अनुशासन", m4v, m4d, "amber",
              "采用 0.25×–0.5× 分数凯利大幅降低估值误差回撤", "Fractional Kelly protects bankroll from estimation error", "분할 켈리로 추정 오차에 따른 파산 위험 방어", "आंशिक केली से अनुमान त्रुटि का जोखिम घटता है"),
        ]
        radar = [
            r("信息发现度", "Price Discovery", "가격 발견력", "प्राइस डिस्कवरी", rad[0], 66),
            r("赔率透明度", "Odds Clarity", "배당 투명성", "ऑड्स पारदर्शिता", rad[1], 68),
            r("风控可量化", "Risk Math", "리스크 정량화", "रिस्क गणित", rad[2], 62),
            r("加密联动度", "Crypto Linkage", "크립토 연동성", "क्रिप्टो जुड़ाव", rad[3], 64),
            r("社区共识度", "Topic Resonance", "커뮤니티 공명", "कम्युनिटी रुचि", rad[4], 65),
        ]
        items.append({
            "productSlug": "polymarket-odds",
            "entitySlug": slug,
            "index": idx,
            "ctaRoute": "topics",
            "ctaUrl": cta("topics"),
            "keywords": [slug, "Polymarket odds", "implied probability", "Kelly criterion crypto", "prediction market"],
            "preset": {"pmCategory": cat, "pmMarketId": mid, "pmYesCents": yesC, "pmMyProbPct": myP, "pmKellyFrac": kf},
            "metrics": metrics,
            "radar": radar,
            "locales": {
                "zh": {
                    "title": zh_b[0], "shortTitle": zh_b[1], "badge": zh_b[2], "tagline": zh_b[3],
                    "directAnswer": f"{zh_b[0]}：当前参考盘口 YES 报价 {yesC}¢（对应毛赔率 {mult:.2f}×），若研究判断真实概率为 {myP}%，则概率优势 Edge = +{edge:.1f}%，按 {kf}× 凯利系数建议单笔仓位占比约 {raw_k:.1f}%。下方工作台已预载对应盘口，可直接拖动滑块验算 EV 并前往 AiLGNS 热点话题参与社区共识讨论。",
                    "keyTakeaways": [
                        "预测市场本质是「概率定价」：买在 40¢ 赢了赚 150%，但若真实概率只有 35%，长期期望值依然为负。",
                        f"实战中永远优先使用 {kf}× 分数凯利并严守单事件仓位上限，避免过度自信导致的黑天鹅回撤。",
                        "将预测市场概率跳变当作加密现货与永续的先行情绪信号，同时前往 AiLGNS 话题社区（#/topics）追踪热议。",
                    ],
                    "methodologyNote": f"已预载 YES={yesC}¢、主观胜率={myP}%、{kf}× 凯利模式；前端同时尝试直连 Polymarket Gamma 公共接口刷新实时盘口。",
                    "ctaLabel": "前往 AiLGNS 热点话题与社区共识 (#/topics)",
                    "ctaNote": "追踪加密热点事件讨论、社区投票与链上非托管执行入口。",
                    "faqs": [
                        [f"如何把 {yesC}¢ 的预测合约报价换算为隐含概率与赔率？", f"{yesC}¢ 直接代表 {yesC}% 的市场隐含胜率；毛赔付倍率为 1 / {c_f:.2f} = {mult:.2f}×，即每投入 $100 若押中 YES 可结算返还 ${100*mult:.0f}（净赚 ${100*(mult-1):.0f}）。"],
                        ["为什么专业量化交易员很少在预测市场使用 1× 全凯利下注？", "因为真实事件概率无法精确测得，一旦主观高估胜率 5%–10%，全凯利仓位会带来剧烈资金曲线回撤；采用 0.5× 半凯利可保留 75% 复利增速同时把方差减半。"],
                        ["预测市场赔率变动如何辅助加密现货与永续交易？", "预测市场参与者用真金白银实时消化监管审批、美联储表态与链上里程碑，其概率急升往往领先现货 K 线数分钟至数小时。"],
                    ],
                },
                "en": {
                    "title": en_b[0], "shortTitle": en_b[1], "badge": en_b[2], "tagline": en_b[3],
                    "directAnswer": f"{en_b[0]}: at a {yesC}¢ YES quote ({mult:.2f}× gross payout), an estimated {myP}% true probability yields a +{edge:.1f}% edge and a {kf}× Kelly stake of ~{raw_k:.1f}%. The live desk below is pre-filled for instant EV & bankroll modeling alongside AiLGNS Topics.",
                    "keyTakeaways": [
                        "Only enter positive-EV setups where your researched probability cleanly exceeds the market price plus spread.",
                        f"Use fractional Kelly ({kf}×) to absorb probability estimation error and avoid catastrophic drawdowns.",
                        "Monitor sharp odds repricing as an early catalyst signal for spot crypto and join consensus on AiLGNS Topics (#/topics).",
                    ],
                    "methodologyNote": f"Pre-filled with YES={yesC}¢, True Prob={myP}%, and {kf}× Kelly mode alongside live Polymarket Gamma API lookup.",
                    "ctaLabel": "Join AiLGNS Topics & Consensus (#/topics)",
                    "ctaNote": "Follow live crypto catalysts, community discussions, and non-custodial execution hubs.",
                    "faqs": [
                        [f"How does a {yesC}¢ share convert to decimal odds and probability?", f"A {yesC}¢ share implies {yesC}% probability and pays $1.00 on YES—a {mult:.2f}× gross multiple (${100*(mult-1):.0f} net profit per $100 staked)."],
                        ["Why prefer Half-Kelly (0.5×) or Quarter-Kelly (0.25×) over Full Kelly?", "Because real-world probability estimates carry uncertainty; Half-Kelly captures 75% of theoretical growth with half the variance."],
                        ["How can prediction odds improve spot or perp crypto timing?", "Informed traders reprice ETF, Fed, and regulatory odds immediately on prediction books, often front-running slower spot reactions."],
                    ],
                },
                "ko": {
                    "title": ko_b[0], "shortTitle": ko_b[1], "badge": ko_b[2], "tagline": ko_b[3],
                    "directAnswer": f"{ko_b[0]}: YES {yesC}¢({mult:.2f}배) 시장가에서 실제 승률을 {myP}%로 추정하면 확률 우위 +{edge:.1f}%, {kf}× 켈리 권장 비중은 약 {raw_k:.1f}%입니다. 아래 계산기에서 기대값(EV)을 실시간 검증하세요.",
                    "keyTakeaways": [
                        "시장 가격보다 높은 객관적 승률 우위(Edge > 0)가 확인될 때만 진입하세요.",
                        f"추정 오차 방어를 위해 {kf}× 분할 켈리 원칙을 적용하는 것이 안전합니다.",
                        "예측 배당 급변을 현물·선물 선행 신호로 활용하고 AiLGNS 토픽(#/topics)에서 의견을 공유하세요.",
                    ],
                    "methodologyNote": f"YES={yesC}¢, 추정 승률={myP}%, {kf}× 켈리 모드가 사전 설정되어 있습니다.",
                    "ctaLabel": "AiLGNS 핫토픽 · 커뮤니티(#/topics) 이동",
                    "ctaNote": "크립토 핵심 이슈 토론과 비수탁 거래 허브를 한곳에서 확인하세요.",
                    "faqs": [
                        [f"{yesC}¢ 가격의 내재 확률과 배당 배수는?", f"{yesC}% 내재 확률이며 적중 시 1달러 지급으로 {mult:.2f}배 총배당을 의미합니다."],
                        ["풀 켈리(1×) 대신 분할 켈리(0.25×~0.5×)를 권장하는 이유는?", "승률 추정 오차 시 계좌 변동성이 급증하므로 반켈리로 변동성을 절반으로 줄이면서 복리 성장의 75%를 유지할 수 있습니다."],
                        ["예측시장 확률 변화가 암호화폐 매매에 어떻게 도움이 되나요?", "ETF 승인·연준 금리·규제 뉴스에 대한 스마트머니 합의가 현물보다 빠르게 반영되기 때문입니다."],
                    ],
                },
                "hi": {
                    "title": hi_b[0], "shortTitle": hi_b[1], "badge": hi_b[2], "tagline": hi_b[3],
                    "directAnswer": f"{hi_b[0]}: {yesC}¢ YES भाव ({mult:.2f}× पेआउट) पर यदि वास्तविक संभावना {myP}% है, तो +{edge:.1f}% एज और {kf}× केली आवंटन ~{raw_k:.1f}% बनता है। नीचे लाइव कैलकुलेटर में EV जांचें।",
                    "keyTakeaways": [
                        "केवल सकारात्मक EV (अनुमानित संभावना > बाज़ार कीमत) वाले सेटअप में प्रवेश करें।",
                        f"अनुमान त्रुटि से बचने के लिए {kf}× आंशिक केली अनुशासन अपनाएं।",
                        "ऑड्स में तेज़ बदलाव को क्रिप्टो कैटलिस्ट संकेत मानें और AiLGNS टॉपिक्स (#/topics) से जुड़ें।",
                    ],
                    "methodologyNote": f"YES={yesC}¢, True Prob={myP}% और {kf}× केली मोड पहले से भरा हुआ है।",
                    "ctaLabel": "AiLGNS टॉपिक्स व कम्युनिटी (#/topics) खोलें",
                    "ctaNote": "लाइव क्रिप्टो मुद्दों और नॉन-कस्टोडियल ट्रेडिंग हब से जुड़ें।",
                    "faqs": [
                        [f"{yesC}¢ शेयर कीमत का निहित प्रतिशत और मल्टीपल क्या है?", f"{yesC}¢ का अर्थ {yesC}% निहित संभावना और {mult:.2f}× ग्रॉस पेआउट है।"],
                        ["फुल केली के बजाय हाफ-केली (0.5×) क्यों बेहतर है?", "यह अनुमान त्रुटि का जोखिम कम करता है और आधे उतार-चढ़ाव के साथ ~75% चक्रवृद्धि वृद्धि देता है।"],
                        ["प्रेडिक्शन ऑड्स क्रिप्टो ट्रेडिंग में कैसे मदद करते हैं?", "ETF, फेड और कानून से जुड़ी खबरों पर स्मार्ट मनी सबसे पहले प्रेडिक्शन मार्केट में प्रतिक्रिया देती है।"],
                    ],
                },
            },
        })

    # =========================================================================
    # 10. CRYPTOBUBBLES-HEATMAP (7 entities -> #/stocks)
    # =========================================================================
    cb_specs = [
        ("top-10-mega-caps", "all", "mcap", "24h", "bitcoin", 10, "Top 10 MCap", "Mega Caps", "$2.6T+", "Market Core", "Size = MCap", "24H Color", "6-Chain Swap", "Low Slippage", [98, 95, 86, 84, 92],
         ("Top 10 巨无霸市值加密气泡热力图", "Top 10 市值气泡图", "巨无霸市值分层",
          "按市值权重呈现全球前 10 大加密巨无霸 24H 涨跌色阶，一秒洞察 BTC、ETH、SOL、BNB、XRP 与 Anubis 核心盘面。")),
        ("top-50-majors", "all", "change", "7d", "ethereum", 24, "Full Market", "Top Majors", "24+ Bubbles", "Multi-Sector", "Size = |7D %|", "Momentum View", "Instant Swap", "One-Click Route", [92, 94, 90, 88, 94],
         ("主流大盘 7 日动量全览气泡热力图", "主流大盘动量气泡图", "全市场 7D 动量",
          "按 7 日涨跌幅绝对值放大强势领涨与回调气泡，全景扫描 L1、DeFi、AI、L2、Meme 与 Anubis 生态资金强弱。")),
        ("defi-heatmap", "DeFi", "change", "7d", "hyperliquid", 24, "DeFi Sector", "Cashflow Leaders", "HYPE · AAVE · UNI", "LINK Included", "Size = |7D %|", "Protocol Beta", "DeFi Swap", "ailgns.dev", [88, 92, 91, 86, 93],
         ("DeFi 协议板块涨跌与换手气泡热力图", "DeFi 板块气泡图", "DeFi 现金流热力",
          "聚焦 Hyperliquid、Aave、Uniswap、Chainlink 等头部 DeFi 协议 7D 涨跌气泡面积，直击资金最活跃协议。")),
        ("ai-agent-heatmap", "AI", "change", "7d", "bittensor", 24, "AI × DePIN", "High-Beta Heat", "TAO · RENDER", "FET · NEAR", "Size = |7D %|", "Narrative Pulse", "Swap + Stocks", "AI Theme Sync", [86, 96, 95, 72, 92],
         ("AI Agent 与去中心化算力板块气泡热力图", "AI 算力气泡图", "AI 叙事高弹性",
          "专页聚焦 Bittensor (TAO)、Render、FET、NEAR 等 AI 算力与代理代币 7 日气泡热力，一眼锁定领涨龙头。")),
        ("meme-volatility-map", "Meme", "vol24h", "24h", "dogecoin", 24, "Meme Beta", "24H Vol Sized", "DOGE · PEPE · WIF", "Retail Pulse", "Size = 24H Vol", "Extreme Swings", "Risk Control", "Fast Exit Swap", [82, 94, 96, 48, 88],
         ("Meme 板块 24H 成交额与高波动气泡图", "Meme 高波动气泡图", "散户情绪温度计",
          "按 24H 成交额呈现 DOGE、PEPE、WIF 等头部 Meme 气泡体量与涨跌红绿切换，实时监控短线投机情绪过热。")),
        ("l2-rotation-map", "L2", "change", "7d", "arbitrum", 24, "Ethereum L2", "Rollup Rotation", "ARB · OP · AERO", "Base & Arb", "Size = |7D %|", "L2 Dispersion", "6-Chain Hub", "Zero Friction", [85, 89, 88, 76, 90],
         ("Layer 2 生态轮动（Arbitrum / Base / OP）气泡热力图", "L2 轮动气泡图", "Rollup 资金轮动",
          "对比 Arbitrum、Optimism、Aerodrome (Base) 等以太坊 Layer 2 生态代币 7D 相对强弱，捕捉扩容赛道轮动节奏。")),
        ("anubis-assets-map", "Anubis 6714", "mcap", "7d", "ailgns", 24, "Anubis 6714", "RPC Live TVL", "AiLGNS · LGNS", "gLGNS Gauge", "Size = Pool TVL", "7D Live View", "OTC + LP 442", "ailgns.dev Direct", [95, 92, 94, 92, 98],
         ("Anubis 6714 核心资产（AiLGNS / LGNS / gLGNS）市值气泡热力图", "Anubis 资产气泡图", "Chain ID 6714 专图",
          "直连 Chain ID 6714 链上 TVL 与实时池价，大尺寸可视化呈现 AiLGNS、LGNS 与 gLGNS 三大核心池强弱与直达入口。")),
    ]

    cb_en = {
        "top-10-mega-caps": ("Top 10 Mega-Cap Crypto Bubble Heatmap", "Top 10 Mega-Caps", "Market-Cap Sized", "Visualize the top 10 global crypto mega-caps sized by market cap with 24H green/red performance color bands."),
        "top-50-majors": ("Major Crypto 7D Momentum Full-Market Bubble Heatmap", "Major 7D Heatmap", "Full-Market Pulse", "Scan 24+ major tokens across L1, DeFi, AI, L2, Meme, and Anubis 6714 sized by 7-day percentage momentum."),
        "defi-heatmap": ("DeFi Protocols 7D Performance Bubble Heatmap", "DeFi Heatmap", "DeFi Sector Map", "Isolate Hyperliquid, Aave, Uniswap, and Chainlink to spot surging real-yield DeFi leaders at a glance."),
        "ai-agent-heatmap": ("AI Agent & DePIN Compute Crypto Bubble Heatmap", "AI Agent Heatmap", "AI Narrative Map", "Track Bittensor (TAO), Render, FET, and NEAR sized by 7-day momentum to identify leading AI compute flows."),
        "meme-volatility-map": ("Meme Coin 24H Volume & Volatility Bubble Map", "Meme Volatility Map", "Retail Beta Map", "Inspect DOGE, PEPE, and WIF sized by 24H trading volume to gauge retail froth and sudden volatility flips."),
        "l2-rotation-map": ("Ethereum Layer 2 Rotation Bubble Heatmap (ARB / OP / Base)", "L2 Rotation Map", "Rollup Heat Map", "Compare 7-day relative performance across Arbitrum, Optimism, and Base ecosystem tokens."),
        "anubis-assets-map": ("Anubis Chain (6714) Core Assets TVL Bubble Heatmap", "Anubis Assets Map", "Chain 6714 Map", "Dedicated TVL-weighted bubble canvas for AiLGNS, LGNS, and gLGNS synced directly from Chain ID 6714 RPC."),
    }
    cb_ko = {
        "top-10-mega-caps": ("시가총액 상위 10대 메가캡 크립토 버블 히트맵", "Top 10 메가캡 맵", "시총 가중 뷰", "BTC·ETH·SOL·BNB·XRP 및 Anubis 핵심 자산의 시총 비례 24H 버블 히트맵."),
        "top-50-majors": ("주요 메이저 코인 7일 모멘텀 전체 버블 히트맵", "메이저 7일 버블맵", "전 섹터 모멘텀", "L1·DeFi·AI·L2·밈코인·Anubis 6714 주요 종목의 7일 등락폭 비례 버블 대시보드."),
        "defi-heatmap": ("DeFi 프로토콜 7일 등락 버블 히트맵", "DeFi 버블 히트맵", "DeFi 섹터 맵", "HYPE·AAVE·UNI·LINK 등 핵심 디파이 프로토콜의 7일 강세를 한눈에 포착합니다."),
        "ai-agent-heatmap": ("AI 에이전트 · DePIN 컴퓨팅 섹터 버블 히트맵", "AI 에이전트 버블맵", "AI 내러티브", "TAO·RENDER·FET·NEAR 등 AI 인프라 토큰의 7일 변동성 버블 분포."),
        "meme-volatility-map": ("밈코인 24H 거래량 · 고변동성 버블 맵", "밈코인 변동성 맵", "리테일 변동성", "DOGE·PEPE·WIF를 24시간 거래량 크기로 시각화해 단기 투기 과열을 점검합니다."),
        "l2-rotation-map": ("이더리움 레이어 2 순환매(ARB · OP · Base) 버블 히트맵", "L2 순환 버블맵", "롤업 섹터 맵", "Arbitrum·Optimism·Base 생태계 토큰의 7일 상대강도 버블 비교."),
        "anubis-assets-map": ("Anubis 체인(6714) 핵심 자산(AiLGNS · LGNS · gLGNS) 버블 맵", "Anubis 자산 맵", "체인 6714 전용", "Chain ID 6714 실시간 TVL 기준 AiLGNS·LGNS·gLGNS 핵심 3자산 버블 시각화."),
    }
    cb_hi = {
        "top-10-mega-caps": ("टॉप 10 मेगा-कैप क्रिप्टो बबल हीटमैप", "टॉप 10 मेगा-कैप", "मार्केट कैप व्यू", "BTC, ETH, SOL, BNB, XRP और Anubis कोर एसेट्स का मार्केट-कैप आधारित 24H बबल हीटमैप।"),
        "top-50-majors": ("प्रमुख क्रिप्टो 7D मोमेंटम फुल-मार्केट बबल हीटमैप", "मेजर 7D हीटमैप", "फुल-मार्केट पल्स", "L1, DeFi, AI, L2, मीम और Anubis 6714 के 24+ प्रमुख टोकनों का 7-दिन मोमेंटम मैप।"),
        "defi-heatmap": ("DeFi प्रोटोकॉल 7D परफॉर्मेंस बबल हीटमैप", "DeFi हीटमैप", "DeFi सेक्टर मैप", "HYPE, AAVE, UNI और LINK के 7D मोमेंटम बबल्स से प्रमुख DeFi लीडर्स पहचानें।"),
        "ai-agent-heatmap": ("AI एजेंट और DePIN कंप्यूट क्रिप्टो बबल हीटमैप", "AI एजेंट हीटमैप", "AI नैरेटिव मैप", "Bittensor (TAO), Render, FET और NEAR के 7-दिन मोमेंटम बबल्स देखें।"),
        "meme-volatility-map": ("मीम कॉइन 24H वॉल्यूम और वोलैटिलिटी बबल मैप", "मीम वोलैटिलिटी मैप", "रिटेल बीटा मैप", "DOGE, PEPE और WIF को 24H वॉल्यूम आकार में देखकर रिटेल गतिविधि परखें।"),
        "l2-rotation-map": ("एथेरियम लेयर 2 रोटेशन बबल हीटमैप (ARB / OP / Base)", "L2 रोटेशन मैप", "रोलअप हीटमैप", "Arbitrum, Optimism और Base इकोसिस्टम टोकनों की 7-दिन सापेक्ष ताकत की तुलना।"),
        "anubis-assets-map": ("Anubis Chain (6714) कोर एसेट्स TVL बबल हीटमैप", "Anubis एसेट मैप", "Chain 6714 मैप", "Chain ID 6714 लाइव TVL आधारित AiLGNS, LGNS और gLGNS का समर्पित बबल कैनवास।"),
    }

    for slug, bsec, bsize, btf, bsel, blim, m1v, m1d, m2v, m2d, m3v, m3d, m4v, m4d, rad, zh_b in cb_specs:
        idx += 1
        en_b = cb_en[slug]
        ko_b = cb_ko[slug]
        hi_b = cb_hi[slug]
        metrics = [
            m("图层切片范围", "Heatmap Slice", "히트맵 범위", "हीटमैप स्लाइस", m1v, m1d, "emerald",
              "预筛当前板块/分层气泡阵，消除视觉干扰", "Pre-filtered bubble cohort for instant scanning", "현재 섹터 맞춤 버블 필터 적용", "त्वरित विश्लेषण हेतु प्री-फ़िल्टर्ड बबल समूह"),
            m("覆盖代表标的", "Featured Leaders", "대표 종목", "प्रमुख एसेट्स", m2v, m2d, "neutral",
              "点击画布任意气泡右侧立即联动展示详情与兑换入口", "Click any bubble to inspect price, cap & swap route", "버블 클릭 시 우측 상세·스왑 경로 연동", "किसी भी बबल पर क्लिक कर विवरण व स्वैप देखें"),
            m("面积编码维度", "Bubble Sizing", "버블 크기 기준", "बबल साइज़िंग", m3v, m3d, "emerald",
              "随时在涨跌幅 / 市值 / 24H 成交额与 24H/7D 间切换", "Toggle sizing across Change %, MCap & Volume live", "등락률·시총·거래량 기준 실시간 전환", "बदलाव %, मार्केट कैप और वॉल्यूम स्विच करें"),
            m("一键直达执行", "Direct Execution", "원클릭 실행", "सीधा निष्पादन", m4v, m4d, "emerald",
              "选中强势或超跌气泡，一键跳转 AiLGNS 6 链闪兑 / OTC", "Jump from any inspected bubble to AiLGNS swaps/OTC", "선택 코인을 AiLGNS 스왑·OTC로 즉시 연결", "चयनित कॉइन को सीधे AiLGNS स्वैप पर ले जाएं"),
        ]
        radar = [
            r("视觉扫描速度", "Scan Speed", "시각 파악 속도", "स्कैन गति", rad[0], 68),
            r("动量辨识度", "Momentum Clarity", "모멘텀 선명도", "मोमेंटम स्पष्टता", rad[1], 66),
            r("板块聚焦度", "Sector Focus", "섹터 집중도", "सेक्टर फोकस", rad[2], 64),
            r("抗波动稳健", "Low Volatility", "변동성 안정", "स्थिरता", rad[3], 62),
            r("直达转化率", "Swap Readiness", "스왑 연계성", "स्वैप तत्परता", rad[4], 68),
        ]
        items.append({
            "productSlug": "cryptobubbles-heatmap",
            "entitySlug": slug,
            "index": idx,
            "ctaRoute": "stocks",
            "ctaUrl": cta("stocks"),
            "keywords": [slug, "crypto bubbles heatmap", "24h crypto map", "market cap bubbles", "multichain swap"],
            "preset": {"bubbleSector": bsec, "bubbleSizeBy": bsize, "bubbleTf": btf, "bubbleSelectedId": bsel, "bubbleLimit": blim},
            "metrics": metrics,
            "radar": radar,
            "locales": {
                "zh": {
                    "title": zh_b[0], "shortTitle": zh_b[1], "badge": zh_b[2], "tagline": zh_b[3],
                    "directAnswer": f"{zh_b[0]}已默认按「{bsec}」切片与「{bsize} / {btf}」面积色阶渲染无重叠矢量气泡画布，并自动同步 CoinGecko 实时行情与 Anubis 6714 实盘池价。点击任意气泡即可在右侧核对实时市值、成交额，并一键直达 AiLGNS 6 链闪兑与美股专区。",
                    "keyTakeaways": [
                        "颜色代表涨跌方向与强弱（深绿领涨、深红领跌），气泡半径可一键在涨跌幅、市值与 24H 成交额三种视角间切换。",
                        "对比「按市值」与「按成交额」两张图：若小市值气泡在成交额视图中异常巨大，往往意味着突发热点资金涌入。",
                        "发现强势突破或超跌机会后，点击右侧按钮直达 AiLGNS（#/stocks 或对应 OTC 入口）完成非托管换仓。",
                    ],
                    "methodologyNote": f"画布已预置筛选={bsec}、尺寸={bsize}、周期={btf}、默认高亮={bsel}，支持桌面与移动端自适应交互。",
                    "ctaLabel": "前往 AiLGNS 6 链闪兑与美股代币 (#/stocks)",
                    "ctaNote": "看清全市场红绿动量，零托管一步完成多链资产与链上美股切换。",
                    "faqs": [
                        ["气泡热力图里的颜色深浅与圆圈大小分别代表什么？", "颜色深浅固定映射所选周期（24H 或 7D）的涨跌幅强弱（绿涨红跌）；圆圈面积则可根据你的分析需求在涨跌幅绝对值、市值/TVL 与 24H 成交额之间自由切换。"],
                        ["如何利用气泡图快速发现异常资金异动？", "把面积维度切换到“按成交额”并观察 24H 色阶，如果某个中小市值币种气泡明显膨胀且呈深绿色，通常代表短期增量买盘集中涌入。"],
                        ["点击气泡后可以直接跳转去哪里非托管交易？", "右侧详情面板会根据当前选中的资产自动匹配最优 AiLGNS 非托管入口——Anubis 资产直达 OTC/拼车，主流币与热门资产直达 6 链聚合闪兑（#/stocks）或 0-KYC 永续。"],
                    ],
                },
                "en": {
                    "title": en_b[0], "shortTitle": en_b[1], "badge": en_b[2], "tagline": en_b[3],
                    "directAnswer": f"{en_b[0]} renders a non-overlapping vector bubble canvas pre-filtered to {bsec} ({bsize} sizing, {btf} performance) combining live CoinGecko updates with verified Anubis 6714 pool telemetry—linking every inspected coin directly to AiLGNS non-custodial execution.",
                    "keyTakeaways": [
                        "Green/red intensity maps directional momentum while bubble radius toggles cleanly across Change %, Market Cap, and 24H Volume.",
                        "Flip from Market Cap to Volume sizing to spot mid-cap tokens absorbing outsized fresh liquidity.",
                        "Click any bubble to inspect real-time metrics and jump straight into AiLGNS 6-chain swaps or OTC.",
                    ],
                    "methodologyNote": f"Pre-configured with Sector={bsec}, Size={bsize}, Timeframe={btf}, and default focus on {bsel}.",
                    "ctaLabel": "Open AiLGNS 6-Chain & Stock Swap (#/stocks)",
                    "ctaNote": "Act on market-wide momentum shifts non-custodially on ailgns.dev.",
                    "faqs": [
                        ["What do bubble color and bubble radius represent?", "Color encodes 24H or 7D price change intensity (green positive, red negative), while radius scales by Change %, Market Cap/TVL, or 24H Volume."],
                        ["How can a bubble heatmap reveal unusual capital rotation?", "Switching size to 24H Volume highlights smaller-cap coins suddenly commanding disproportionate turnover."],
                        ["Where do the inspector buttons route for non-custodial execution?", "Anubis 6714 bubbles route to OTC/LP carpool, while global majors route directly to AiLGNS 6-chain swaps (#/stocks) or 0-KYC perps."],
                    ],
                },
                "ko": {
                    "title": ko_b[0], "shortTitle": ko_b[1], "badge": ko_b[2], "tagline": ko_b[3],
                    "directAnswer": f"{ko_b[0]}는 '{bsec}' 필터와 '{bsize} / {btf}' 기준으로 비겹침 SVG 버블을 시각화하며, 실시간 CoinGecko 시세와 Anubis 6714 풀 데이터를 통합해 클릭 한 번으로 AiLGNS 6체인 스왑에 연결합니다.",
                    "keyTakeaways": [
                        "색상은 등락 강도(초록 상승·빨강 하락), 버블 반지름은 등락률·시총·거래량 기준으로 즉시 전환됩니다.",
                        "시총 기준에서 거래량 기준으로 바꾸면 중소형 코인의 급격한 수급 유입을 한눈에 찾을 수 있습니다.",
                        "버블을 클릭해 상세 수치를 확인한 뒤 우측 버튼으로 AiLGNS 스왑·OTC로 바로 이동하세요.",
                    ],
                    "methodologyNote": f"섹터={bsec}, 크기={bsize}, 기간={btf}, 기본 선택={bsel}이 사전 적용되어 있습니다.",
                    "ctaLabel": "AiLGNS 6체인 · 미국주식 스왑(#/stocks) 열기",
                    "ctaNote": "시장 모멘텀 확인 후 ailgns.dev에서 비수탁 멀티체인 스왑을 실행하세요.",
                    "faqs": [
                        ["버블 색상과 크기는 각각 무엇을 뜻하나요?", "색상은 24H/7D 등락 강도를, 크기는 선택한 기준(등락률·시총·24H 거래량)을 비례 표현합니다."],
                        ["버블 히트맵으로 수급 이상 종목을 찾는 법은?", "크기 기준을 '거래량'으로 전환했을 때 시총 대비 유난히 크게 표시되는 초록 버블이 단기 자금 유입 종목입니다."],
                        ["버블 선택 후 거래는 어디로 연결되나요?", "Anubis 자산은 OTC·카풀로, 글로벌 메이저 코인은 AiLGNS 6체인 스왑(#/stocks)과 무KYC 선물로 직결됩니다."],
                    ],
                },
                "hi": {
                    "title": hi_b[0], "shortTitle": hi_b[1], "badge": hi_b[2], "tagline": hi_b[3],
                    "directAnswer": f"{hi_b[0]} पहले से '{bsec}' स्लाइस ({bsize} साइज़, {btf}) के साथ नॉन-ओवरलैपिंग SVG बबल कैनवास दिखाता है और लाइव CoinGecko व Anubis 6714 डेटा को AiLGNS 6-चेन स्वैप से जोड़ता है।",
                    "keyTakeaways": [
                        "हरा/लाल रंग 24H या 7D गति दर्शाता है, जबकि बबल का आकार बदलाव %, मार्केट कैप या वॉल्यूम अनुसार बदलता है।",
                        "मार्केट कैप से 24H वॉल्यूम व्यू पर स्विच करके अचानक पूंजी प्रवाह वाले कॉइन्स तुरंत पहचानें।",
                        "किसी भी बबल पर क्लिक करें और दाईं ओर से सीधे AiLGNS स्वैप या OTC पर जाएं।",
                    ],
                    "methodologyNote": f"सेक्टर={bsec}, साइज़={bsize}, टाइमफ्रेम={btf} और डिफ़ॉल्ट चयन={bsel} प्री-सेट है।",
                    "ctaLabel": "AiLGNS 6-चेन और स्टॉक स्वैप (#/stocks) खोलें",
                    "ctaNote": "मार्केट मोमेंटम देखने के बाद ailgns.dev पर नॉन-कस्टोडियल स्वैप करें।",
                    "faqs": [
                        ["बबल का रंग और आकार क्या दर्शाता है?", "रंग 24H/7D कीमत बदलाव (हरा सकारात्मक, लाल नकारात्मक) और त्रिज्या चुने गए मानदंड (बदलाव %, मार्केट कैप या वॉल्यूम) को दिखाती है।"],
                        ["बबल हीटमैप से अचानक कैपिटल रोटेशन कैसे पहचानें?", "24H वॉल्यूम साइज़िंग पर स्विच करने से वे छोटे कॉइन उभर आते हैं जिनमें अचानक भारी ट्रेडिंग आ रही है।"],
                        ["बबल चुनने के बाद ट्रेड कहां निष्पादित होता है?", "Anubis एसेट्स OTC/LP कारपूल और ग्लोबल एसेट्स सीधे AiLGNS 6-चेन स्वैप (#/stocks) से जुड़ते हैं।"],
                    ],
                },
            },
        })

    return items
