#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
AnubisPulse Live On-Chain Telemetry & Market Snapshot Collector.
Queries Anubis Chain (Chain ID 6714) public RPCs directly for verifiable block height,
spot pool reserves (AiLGNS/DAI, AiLGNS/LGNS, AiLGNS/gLGNS), LP pool TVL, and Gauge APRs,
plus public OTC fee-savings telemetry and macro crypto market benchmarks (BTC/ETH/SOL).
Writes data/live_snapshot.json for static generation and AI knowledge corpora.
"""
from __future__ import annotations

import datetime
import json
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "data" / "live_snapshot.json"

RPCS = ["https://rpc.anubispace.org", "https://rpc.ailgns.dev"]
UA = "AnubisPulse-Telemetry/1.0 (+https://anubispulse.com/)"

PAIR_DAI = "0x0a1cce65d995c6c5100e6f5ba3c388ef34cecaf0"
PAIR_LGNS = "0xc5029d6e80d2fdce321b2b51010e9ce3b1edf1a2"
PAIR_GLGNS = "0xbfaae809c1803ec4ae73a506309b3036c48d65a8"
GAUGE_MGR = "0x5ddc8a13eabda89593beb885ab8b2afda26a3587"
GAUGE_REG = "0x8b52b9e85f7ce788c2c141cc2eb98965c705abb0"
GAUGE_VOT = "0x81a42a20f754dbecf7aee69685d844a880dea618"
GAUGE_HLT = "0xb8bc3c6b90aadd9aff393ecb4297b7fd6876f510"
CLOCK = "0x6c5352e15a8327c3f44898fe220100edc2989c58"
EPOCH_BUDGET_AIL = 2019.230769


def pad64(val) -> str:
    if isinstance(val, int):
        return f"{val:064x}"
    return str(val).lower().removeprefix("0x").rjust(64, "0")


def rpc_call(method: str, params: list):
    payload = json.dumps({"jsonrpc": "2.0", "id": 1, "method": method, "params": params}).encode("utf-8")
    for rpc in RPCS:
        try:
            req = urllib.request.Request(rpc, data=payload, headers={"Content-Type": "application/json", "User-Agent": UA}, method="POST")
            with urllib.request.urlopen(req, timeout=12) as r:
                d = json.loads(r.read().decode("utf-8", "replace"))
                if d.get("result") is not None:
                    return d["result"]
        except Exception:
            continue
    return None


def eth_call(to: str, data: str) -> str:
    return rpc_call("eth_call", [{"to": to, "data": data}, "latest"]) or "0x"


def word(hex_str: str, idx: int) -> int:
    s = str(hex_str or "").removeprefix("0x")
    chunk = s[idx * 64 : (idx + 1) * 64]
    return int(chunk, 16) if len(chunk) == 64 else 0


def fetch_anubis_pools():
    block_hex = rpc_call("eth_blockNumber", [])
    block_num = int(block_hex, 16) if block_hex else 0
    epoch = word(eth_call(CLOCK, "0x76671808"), 0) or 11

    res_dai = eth_call(PAIR_DAI, "0x0902f1ac")
    r_ail_dai = word(res_dai, 0) / 1e18
    r_dai = word(res_dai, 1) / 1e18
    ail_px = (r_dai / r_ail_dai) if r_ail_dai > 0 else 0.0
    dai_pool_tvl = r_dai * 2

    pools = {}
    for pid, pair, dec, sym in [
        ("lgns", PAIR_LGNS, 9, "LGNS"),
        ("glgns", PAIR_GLGNS, 18, "gLGNS"),
    ]:
        res = eth_call(pair, "0x0902f1ac")
        sup = word(eth_call(pair, "0x18160ddd"), 0)
        status = word(eth_call(GAUGE_REG, "0x97a5d5b5" + pad64(pair)), 0)
        hlt = eth_call(GAUGE_HLT, "0x4a4aac1a" + pad64(pair))
        cap_bps = word(hlt, 2) if len(hlt) >= 194 else 5000
        active_lp = word(eth_call(GAUGE_MGR, "0x5ce84e86" + pad64(pair)), 0)
        gauge_lp = word(eth_call(pair, "0x70a08231" + pad64(GAUGE_MGR)), 0)
        w_cur = word(eth_call(GAUGE_VOT, "0x8935ced5" + pad64(epoch) + pad64(pair)), 0)
        w_prev = word(eth_call(GAUGE_VOT, "0x8935ced5" + pad64(max(1, epoch - 1)) + pad64(pair)), 0)
        weight_bps = w_cur if w_cur > 0 else w_prev

        a_num = word(res, 0) / 1e18
        b_num = word(res, 1) / (10 ** dec)
        b_px = (a_num * ail_px / b_num) if (b_num > 0 and ail_px > 0) else 0.0
        tvl = a_num * ail_px * 2
        staked_lp = active_lp if active_lp > 0 else gauge_lp
        staked_tvl = tvl * min(1.0, staked_lp / sup) if sup > 0 else 0.0
        epoch_ail = EPOCH_BUDGET_AIL * (weight_bps / 10000.0) * (cap_bps / 10000.0) if (status == 1 and weight_bps > 0 and cap_bps > 0) else 0.0
        gross_apr = ((epoch_ail * 52.0 * ail_px) / staked_tvl * 100.0) if (epoch_ail > 0 and staked_tvl > 1000) else 0.0
        # 442 carpool net APR per side: 40% share of pool after 3.5% default turbine cost, on 50% capital side = 0.8 * 0.965
        carpool_side_apr = gross_apr * 0.965 * 0.8
        pools[pid] = {
            "pair": pair,
            "symbol": sym,
            "price_dai": round(b_px, 6 if b_px < 10 else 2),
            "reserve_ailgns": round(a_num, 4),
            "reserve_token": round(b_num, 4 if dec == 18 else 2),
            "tvl_dai": round(tvl, 2),
            "staked_tvl_dai": round(staked_tvl, 2),
            "gauge_active": status == 1,
            "gross_apr_pct": round(gross_apr, 1),
            "carpool_442_est_apr_pct": round(carpool_side_apr, 1),
        }

    return {
        "chain_id": 6714,
        "block_number": block_num,
        "epoch": epoch,
        "ailgns_price_dai": round(ail_px, 2),
        "ailgns_dai_tvl_dai": round(dai_pool_tvl, 2),
        "lgns_price_dai": pools["lgns"]["price_dai"],
        "glgns_price_dai": pools["glgns"]["price_dai"],
        "pools": pools,
    }


def fetch_otc_benchmark():
    try:
        req = urllib.request.Request("https://ailgns.dev/api/saved", headers={"User-Agent": UA})
        with urllib.request.urlopen(req, timeout=12) as r:
            d = json.loads(r.read().decode("utf-8", "replace"))
            a = d.get("all") or {}
            return {
                "saved_dai": round(float(a.get("dai") or 0), 2),
                "trades": int(a.get("n") or 0),
                "volume_dai": round(float(a.get("vol") or 0), 2),
            }
    except Exception:
        return {}


def fetch_macro_crypto():
    try:
        url = "https://api.coingecko.com/api/v3/simple/price?ids=bitcoin,ethereum,solana&vs_currencies=usd&include_24hr_change=true"
        req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept": "application/json"})
        with urllib.request.urlopen(req, timeout=10) as r:
            d = json.loads(r.read().decode("utf-8", "replace"))
            out = {}
            for cid, sym in [("bitcoin", "BTC"), ("ethereum", "ETH"), ("solana", "SOL")]:
                row = d.get(cid) or {}
                if row.get("usd"):
                    out[sym] = {
                        "price_usd": round(float(row["usd"]), 2),
                        "change_24h_pct": round(float(row.get("usd_24h_change") or 0), 2),
                    }
            return out
    except Exception:
        return {}


def main():
    prev = {}
    if OUT.is_file():
        try:
            prev = json.loads(OUT.read_text(encoding="utf-8"))
        except Exception:
            prev = {}

    now_utc = datetime.datetime.now(datetime.timezone.utc)
    anubis = fetch_anubis_pools()
    otc = fetch_otc_benchmark() or prev.get("otc_benchmark") or {}
    macro = fetch_macro_crypto() or prev.get("macro_crypto") or {}

    if not anubis.get("block_number") and prev.get("anubis"):
        anubis = prev["anubis"]

    snap = {
        "updated_utc": now_utc.strftime("%Y-%m-%dT%H:%M:%SZ"),
        "updated_date": now_utc.strftime("%Y-%m-%d"),
        "source_note": "Direct Anubis Chain (ID 6714) RPC state + public OTC fee-savings telemetry + spot crypto benchmarks.",
        "anubis": anubis,
        "otc_benchmark": otc,
        "macro_crypto": macro,
    }
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(snap, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps(snap, ensure_ascii=False, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
