// AnubisPulse Same-Origin Telemetry Collector & Signed Rollup Exporter (/api/pulse-m)
// Strictly isolated to anubispulse.com; reads require RSA-SHA256 signed headers.

const READ_PUB_SPKI =
  "MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAxGYx1BrPvg5cy5c6hIVXFTU+9/DVw0oGhCPZR/o3WpeBEgNgIoxfJP/Xg0H/ZlbnWQsczchMBmxREdjpB3txKTkWRa4RfbuOCTTZb4wLxI+Apo93p7uqQn0Cr6KxuXpM29Dxbkz8O9LSWHqS2uvLAos5Ijdycokphu/MdwMDTXabTS0xCZ05Fy5RYXKImxrM2Lg6Ei5TjFQ2mVdoXfA9kgPxM2lnt8flM/rhL0SgXmWC6eW+RrQEH/Gu/n28PcK53F7+NTkgpte0GbjfkrpJkrX61gSe1TLqEQ3yxxGdp4eDhEv45pNN1uy6Ud9szXxHIOt1/GeFM5LV8uiH1cqdHwIDAQAB";

const ALLOWED_ORIGINS = new Set([
  "https://anubispulse.com",
  "https://www.anubispulse.com",
]);

const DC_RE =
  /amazon|\baws\b|google cloud|google llc|microsoft|azure|digitalocean|linode|akamai|vultr|choopa|ovh|hetzner|alibaba|aliyun|tencent cloud|oracle|m247|datacamp|cdn77|leaseweb|contabo|cloudflare|hosting|server|data ?cent|\bvpn\b|proxy|colocation|zenlayer|\bdmit\b|racknerd|psychz|quadranet|g-?core|cloud/i;

const REF_RULES = [
  [/chatgpt\.com|chat\.openai\.com|openai\.com/i, "ChatGPT", "ai"],
  [/perplexity\.ai/i, "Perplexity", "ai"],
  [/claude\.ai|anthropic\.com/i, "Claude", "ai"],
  [/gemini\.google\.com|bard\.google\.com/i, "Gemini", "ai"],
  [/deepseek\.com/i, "DeepSeek", "ai"],
  [/doubao\.com/i, "豆包", "ai"],
  [/kimi\.moonshot\.cn|kimi\.ai|moonshot\.cn/i, "Kimi", "ai"],
  [/yuanbao\.tencent\.com/i, "腾讯元宝", "ai"],
  [/tongyi\.aliyun\.com|qianwen\.com|qwen\.ai/i, "通义千问", "ai"],
  [/yiyan\.baidu\.com/i, "文心一言", "ai"],
  [/copilot\.microsoft\.com/i, "Copilot", "ai"],
  [/grok\.com|x\.ai/i, "Grok", "ai"],
  [/metaso\.cn/i, "秘塔 AI", "ai"],
  [/phind\.com|you\.com|poe\.com/i, "其他 AI", "ai"],
  [/google\./i, "Google", "seo"],
  [/bing\.com/i, "Bing", "seo"],
  [/baidu\.com/i, "百度", "seo"],
  [/toutiao\.com/i, "头条搜索", "seo"],
  [/quark\.cn|sm\.cn/i, "夸克", "seo"],
  [/sogou\.com/i, "搜狗", "seo"],
  [/so\.com/i, "360搜索", "seo"],
  [/naver\.com/i, "Naver", "seo"],
  [/yandex\./i, "Yandex", "seo"],
  [/duckduckgo\.com/i, "DuckDuckGo", "seo"],
  [/yahoo\./i, "Yahoo", "seo"],
  [/t\.co|twitter\.com|x\.com/i, "X / Twitter", "social"],
  [/youtube\.com|youtu\.be/i, "YouTube", "social"],
  [/t\.me|telegram\.org/i, "Telegram", "social"],
  [/zhihu\.com/i, "知乎", "social"],
  [/reddit\.com/i, "Reddit", "social"],
  [/debox\.pro|debox\.space/i, "DeBox", "social"],
  [/medium\.com/i, "Medium", "social"],
];

const UA_AI = [
  [/@deepseek-ai|deepseek/i, "DeepSeek", "ai"],
  [/ChatGPT\//i, "ChatGPT", "ai"],
  [/Doubao/i, "豆包", "ai"],
  [/Perplexity\//i, "Perplexity", "ai"],
  [/Kimi\//i, "Kimi", "ai"],
];

const Q_PARAMS = ["q", "wd", "word", "query", "text", "keyword", "p", "s", "utm_term"];
const enc = new TextEncoder();
const b64ToU8 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));

function bjDay(ms = Date.now()) {
  return new Date(ms + 8 * 3600e3).toISOString().slice(0, 10);
}

function listDays(n) {
  const count = Math.max(1, Math.min(30, Number(n) || 7));
  const out = [];
  const now = Date.now();
  for (let i = count - 1; i >= 0; i--) {
    out.push(bjDay(now - i * 86400e3));
  }
  return out;
}

function hash4(s) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 33 + s.charCodeAt(i)) >>> 0;
  return h % 4;
}

function classify(refRaw, utmRaw, qRaw, uaRaw) {
  let src = "直接访问";
  let cat = "direct";
  let kw = String(qRaw || "").trim().slice(0, 100);

  for (const [re, name, c] of UA_AI) {
    if (re.test(uaRaw)) {
      src = name;
      cat = c;
      break;
    }
  }

  if (refRaw) {
    try {
      const u = new URL(refRaw);
      const host = u.hostname.toLowerCase();
      if (!/^(www\.)?anubispulse\.com$/.test(host)) {
        let hit = false;
        for (const [re, name, c] of REF_RULES) {
          if (re.test(host)) {
            src = name;
            cat = c;
            hit = true;
            break;
          }
        }
        if (!hit) {
          src = host.replace(/^www\./, "").slice(0, 32);
          cat = "referral";
        }
        if (!kw) {
          for (const k of Q_PARAMS) {
            const v = (u.searchParams.get(k) || "").trim();
            if (v && v.length <= 100) {
              kw = v;
              break;
            }
          }
        }
      }
    } catch (_) {}
  }

  const uKey = String(utmRaw || "").toLowerCase().trim();
  if (uKey && cat === "direct") {
    for (const [re, name, c] of REF_RULES) {
      if (re.test(uKey)) {
        src = name;
        cat = c;
        break;
      }
    }
    if (cat === "direct") {
      src = uKey.slice(0, 24);
      cat = "social";
    }
  }

  return { src, cat, kw };
}

function jsonReply(status, data) {
  return Response.json(data, {
    status,
    headers: {
      "Cache-Control": "private, no-store",
      "X-Robots-Tag": "noindex, nofollow",
      "X-Content-Type-Options": "nosniff",
    },
  });
}

async function verifyReadSig(req, daysParam) {
  const tsRaw = req.headers.get("x-pulse-ts") || "";
  const sigRaw = req.headers.get("x-pulse-sig") || "";
  if (!/^\d{10}$/.test(tsRaw) || !/^[A-Za-z0-9+/=]{300,600}$/.test(sigRaw)) return false;
  const tsNum = Number(tsRaw);
  const nowSec = Math.floor(Date.now() / 1000);
  if (!Number.isFinite(tsNum) || Math.abs(nowSec - tsNum) > 300) return false;
  try {
    const alg = { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" };
    const key = await crypto.subtle.importKey("spki", b64ToU8(READ_PUB_SPKI), alg, false, ["verify"]);
    const msg = `GET|/api/pulse-m|${daysParam}|${tsRaw}`;
    return await crypto.subtle.verify(alg, key, b64ToU8(sigRaw), enc.encode(msg));
  } catch (_) {
    return false;
  }
}

export async function onRequestOptions(ctx) {
  const origin = ctx.request.headers.get("origin") || "";
  const h = { "cache-control": "no-store" };
  if (ALLOWED_ORIGINS.has(origin)) {
    h["access-control-allow-origin"] = origin;
    h["access-control-allow-methods"] = "POST, OPTIONS";
    h["access-control-allow-headers"] = "content-type";
  }
  return new Response(null, { status: 204, headers: h });
}

export async function onRequestPost(ctx) {
  const req = ctx.request;
  const origin = req.headers.get("origin") || "";
  const h = { "cache-control": "no-store" };
  if (!ALLOWED_ORIGINS.has(origin)) return new Response(null, { status: 204, headers: h });
  h["access-control-allow-origin"] = origin;

  const kv = ctx.env && ctx.env.PULSE_KV;
  if (!kv) return new Response(null, { status: 204, headers: h });

  let body;
  try {
    const raw = await req.text();
    if (!raw || raw.length > 2048) return new Response(null, { status: 204, headers: h });
    body = JSON.parse(raw);
    if (!body || typeof body !== "object" || Array.isArray(body)) return new Response(null, { status: 204, headers: h });
  } catch (_) {
    return new Response(null, { status: 204, headers: h });
  }

  const sid = String(body.sid || "").replace(/[^a-z0-9_-]/gi, "").slice(0, 20);
  if (sid.length < 6) return new Response(null, { status: 204, headers: h });

  const ev = body.ev === "hb" || body.ev === "out" ? body.ev : "open";
  const path = String(body.path || "/").replace(/\?.*$/, "").slice(0, 140) || "/";
  const ref = String(body.ref || "").slice(0, 280);
  const utm = String(body.utm || "").slice(0, 32);
  const q = String(body.q || "").slice(0, 100);
  const lang = String(body.lang || "").slice(0, 12);
  const dev = String(body.dev || "").slice(0, 16);
  const dw = Math.max(0, Math.min(3600, Math.round(Number(body.dw) || 0)));
  const pv = Math.max(1, Math.min(99, Math.round(Number(body.pv) || 1)));
  const outUrl = String(body.outUrl || "").slice(0, 180);

  const ip = (req.headers.get("cf-connecting-ip") || "").slice(0, 64);
  const cf = req.cf || {};
  const cc = String(cf.country || req.headers.get("cf-ipcountry") || "").toUpperCase().slice(0, 4);
  const isp = String(cf.asOrganization || "").slice(0, 44);
  const dc = DC_RE.test(isp) ? 1 : 0;
  const ua = req.headers.get("user-agent") || "";
  const now = Date.now();
  const day = bjDay(now);
  const shardKey = `pv:${day}:${hash4(sid)}`;

  const work = (async () => {
    try {
      const sh = (await kv.get(shardKey, "json")) || {
        d: day,
        list: [],
        sum: { n: 0, pv: 0, ai: 0, seo: 0, social: 0, direct: 0, out: 0 },
      };
      if (!Array.isArray(sh.list)) sh.list = [];
      if (!sh.sum) sh.sum = { n: 0, pv: 0, ai: 0, seo: 0, social: 0, direct: 0, out: 0 };

      const cur = sh.list.find((x) => x && x.sid === sid);
      if (cur) {
        if (dw > (cur.dw || 0)) cur.dw = dw;
        if (pv > (cur.pv || 1)) {
          sh.sum.pv += pv - (cur.pv || 1);
          cur.pv = pv;
        }
        cur.last = path;
        cur.u = now;
        if (ev === "out" && outUrl) {
          if (!Array.isArray(cur.outs)) cur.outs = [];
          if (!cur.outs.includes(outUrl) && cur.outs.length < 8) {
            cur.outs.push(outUrl);
            sh.sum.out = (sh.sum.out || 0) + 1;
          }
        }
      } else {
        if (ev === "hb" && dw === 0 && !ref) return;
        const info = classify(ref, utm, q, ua);
        const rec = {
          sid,
          t: now,
          u: now,
          ip,
          cc,
          isp,
          dc,
          src: info.src,
          cat: info.cat,
          kw: info.kw,
          entry: path,
          last: path,
          dw,
          pv,
          lang,
          dev,
          outs: ev === "out" && outUrl ? [outUrl] : [],
        };
        sh.list.unshift(rec);
        if (sh.list.length > 140) {
          const ext = sh.list.filter((x) => x && x.cat !== "direct");
          const dir = sh.list.filter((x) => x && x.cat === "direct");
          const maxE = Math.min(ext.length, 115);
          sh.list = ext
            .slice(0, maxE)
            .concat(dir.slice(0, Math.max(25, 140 - maxE)))
            .sort((a, b) => (b.t || 0) - (a.t || 0));
        }
        sh.sum.n += 1;
        sh.sum.pv += pv;
        if (info.cat === "ai") sh.sum.ai += 1;
        else if (info.cat === "seo") sh.sum.seo += 1;
        else if (info.cat === "direct") sh.sum.direct += 1;
        else sh.sum.social += 1;
        if (rec.outs.length) sh.sum.out = (sh.sum.out || 0) + 1;
      }

      await kv.put(shardKey, JSON.stringify(sh), { expirationTtl: 35 * 86400 });
    } catch (_) {}
  })();

  if (ctx.waitUntil) ctx.waitUntil(work);
  else await work;
  return new Response(null, { status: 204, headers: h });
}

export async function onRequestGet(ctx) {
  const req = ctx.request;
  const u = new URL(req.url);
  const daysStr = String(Math.max(1, Math.min(30, Number(u.searchParams.get("days")) || 7)));
  if (!(await verifyReadSig(req, daysStr))) {
    return jsonReply(403, { error: "forbidden" });
  }
  const kv = ctx.env && ctx.env.PULSE_KV;
  if (!kv) return jsonReply(503, { error: "kv_unavailable" });

  const days = listDays(Number(daysStr));
  const visKeys = [];
  const botKeys = [];
  for (const d of days) {
    for (let i = 0; i < 4; i++) {
      visKeys.push({ d, k: `pv:${d}:${i}` });
      botKeys.push({ d, k: `pb:d:${d}:${i}` });
    }
  }

  const [visShards, botShards] = await Promise.all([
    Promise.all(visKeys.map((x) => kv.get(x.k, "json").catch(() => null))),
    Promise.all(botKeys.map((x) => kv.get(x.k, "json").catch(() => null))),
  ]);

  const allIps = new Set();
  const aiIps = new Set();
  const seoIps = new Set();
  const extIps = new Set();
  const engMap = new Map();
  const seoMap = new Map();
  const ccMap = new Map();
  const pgMap = new Map();
  const kwMap = new Map();
  const outMap = new Map();
  const dayMap = new Map(days.map((d) => [d, { day: d, sessions: 0, ips: new Set(), ai: 0, seo: 0, out: 0, bots: 0, aiFetch: 0 }]));

  let sessions = 0, pvSum = 0, aiCnt = 0, seoCnt = 0, socialCnt = 0, directCnt = 0, outCnt = 0, dwSum = 0, bounceCnt = 0;
  let uncN = 0, uncPv = 0, uncAi = 0, uncSeo = 0, uncOut = 0;
  const recentExt = [];

  for (let i = 0; i < visShards.length; i++) {
    const sh = visShards[i];
    if (!sh) continue;
    if (sh.sum) {
      uncN += Number(sh.sum.n) || 0;
      uncPv += Number(sh.sum.pv) || 0;
      uncAi += Number(sh.sum.ai) || 0;
      uncSeo += Number(sh.sum.seo) || 0;
      uncOut += Number(sh.sum.out) || 0;
    }
    if (!Array.isArray(sh.list)) continue;
    const dm = dayMap.get(visKeys[i].d);
    for (const r of sh.list) {
      if (!r || !r.sid) continue;
      sessions++;
      const pv = Math.max(1, Number(r.pv) || 1);
      const dw = Number(r.dw) || 0;
      pvSum += pv;
      dwSum += dw;
      if (dw < 10) bounceCnt++;
      if (r.ip) {
        allIps.add(r.ip);
        if (dm) dm.ips.add(r.ip);
      }
      if (dm) dm.sessions++;

      if (r.cat === "ai") {
        aiCnt++;
        if (r.ip) { aiIps.add(r.ip); extIps.add(r.ip); }
        if (dm) dm.ai++;
        const e = engMap.get(r.src) || { src: r.src, n: 0, ips: new Set(), out: 0, dwSum: 0 };
        e.n++; if (r.ip) e.ips.add(r.ip); e.dwSum += dw; if (r.outs && r.outs.length) e.out++;
        engMap.set(r.src, e);
      } else if (r.cat === "seo") {
        seoCnt++;
        if (r.ip) { seoIps.add(r.ip); extIps.add(r.ip); }
        if (dm) dm.seo++;
        const e = seoMap.get(r.src) || { src: r.src, n: 0, ips: new Set(), out: 0, dwSum: 0 };
        e.n++; if (r.ip) e.ips.add(r.ip); e.dwSum += dw; if (r.outs && r.outs.length) e.out++;
        seoMap.set(r.src, e);
      } else if (r.cat === "direct") {
        directCnt++;
      } else {
        socialCnt++;
        if (r.ip) extIps.add(r.ip);
      }

      if (r.cat !== "direct") {
        recentExt.push({
          t: r.t, ip: r.ip, cc: r.cc, isp: r.isp, dc: r.dc, src: r.src, cat: r.cat,
          kw: r.kw, entry: r.entry, dw, pv, outs: r.outs || [],
        });
      }

      const cc = r.cc || "未知";
      const co = ccMap.get(cc) || { cc, n: 0, ips: new Set(), ai: 0, seo: 0 };
      co.n++; if (r.ip) co.ips.add(r.ip); if (r.cat === "ai") co.ai++; if (r.cat === "seo") co.seo++;
      ccMap.set(cc, co);

      const pg = r.entry || "/";
      const po = pgMap.get(pg) || { path: pg, n: 0, ai: 0, seo: 0, out: 0, dwSum: 0 };
      po.n++; if (r.cat === "ai") po.ai++; if (r.cat === "seo") po.seo++; po.dwSum += dw;
      if (r.outs && r.outs.length) po.out++;
      pgMap.set(pg, po);

      if (r.kw) {
        const ko = kwMap.get(r.kw) || { kw: r.kw, n: 0, ai: 0, seo: 0, out: 0 };
        ko.n++; if (r.cat === "ai") ko.ai++; if (r.cat === "seo") ko.seo++;
        if (r.outs && r.outs.length) ko.out++;
        kwMap.set(r.kw, ko);
      }

      if (Array.isArray(r.outs) && r.outs.length) {
        outCnt += r.outs.length;
        if (dm) dm.out += r.outs.length;
        for (const ou of r.outs) {
          outMap.set(ou, (outMap.get(ou) || 0) + 1);
        }
      }
    }
  }

  // Aggregate edge bot shards
  const botMap = new Map();
  const pathBotMap = new Map();
  const recentFetches = [];
  let botTotal = 0, aiFetchTotal = 0, aiSearchTotal = 0, seoBotTotal = 0, err4 = 0, err5 = 0;

  for (let i = 0; i < botShards.length; i++) {
    const sh = botShards[i];
    if (!sh) continue;
    const dm = dayMap.get(botKeys[i].d);
    if (sh.st) {
      err4 += Number(sh.st.e4) || 0;
      err5 += Number(sh.st.e5) || 0;
    }
    if (sh.bots) {
      for (const [bName, bInfo] of Object.entries(sh.bots)) {
        const ok = Number(bInfo.ok) || 0;
        const err = Number(bInfo.err) || 0;
        const tot = ok + err;
        botTotal += tot;
        if (bInfo.cat === "ai_fetch") aiFetchTotal += tot;
        else if (bInfo.cat === "ai_search" || bInfo.cat === "ai_train") aiSearchTotal += tot;
        else if (bInfo.cat === "seo") seoBotTotal += tot;
        if (dm) {
          dm.bots += tot;
          if (bInfo.cat === "ai_fetch") dm.aiFetch += tot;
        }
        const agg = botMap.get(bName) || { bot: bName, cat: bInfo.cat, ok: 0, err: 0, paths: new Set() };
        agg.ok += ok;
        agg.err += err;
        if (bInfo.paths) {
          for (const [p, c] of Object.entries(bInfo.paths)) {
            agg.paths.add(p);
            const pm = pathBotMap.get(p) || { path: p, total: 0, aiFetch: 0, seo: 0, bots: new Set() };
            pm.total += Number(c) || 0;
            if (bInfo.cat === "ai_fetch") pm.aiFetch += Number(c) || 0;
            if (bInfo.cat === "seo") pm.seo += Number(c) || 0;
            pm.bots.add(bName);
            pathBotMap.set(p, pm);
          }
        }
        botMap.set(bName, agg);
      }
    }
    if (Array.isArray(sh.fetches)) {
      for (const f of sh.fetches) recentFetches.push(f);
    }
  }

  recentExt.sort((a, b) => (b.t || 0) - (a.t || 0));
  recentFetches.sort((a, b) => (b.t || 0) - (a.t || 0));

  return jsonReply(200, {
    site: "anubispulse.com",
    updated: new Date(Date.now() + 8 * 3600e3).toISOString().replace("T", " ").slice(0, 19),
    range: { from: days[0], to: days[days.length - 1], days: days.length },
    summary: {
      sessions: Math.max(sessions, uncN),
      pv: Math.max(pvSum, uncPv),
      uniqueIps: allIps.size,
      extUniqueIps: extIps.size,
      aiSessions: Math.max(aiCnt, uncAi),
      aiUniqueIps: aiIps.size,
      seoSessions: Math.max(seoCnt, uncSeo),
      seoUniqueIps: seoIps.size,
      socialSessions: socialCnt,
      directSessions: directCnt,
      outboundClicks: Math.max(outCnt, uncOut),
      avgDwell: sessions ? Math.round(dwSum / sessions) : 0,
      bounceRate: sessions ? Math.round((bounceCnt / sessions) * 100) : 0,
    },
    byAiEngine: [...engMap.values()]
      .map((x) => ({ src: x.src, n: x.n, ips: x.ips.size, out: x.out, avgDwell: x.n ? Math.round(x.dwSum / x.n) : 0 }))
      .sort((a, b) => b.n - a.n),
    bySeoEngine: [...seoMap.values()]
      .map((x) => ({ src: x.src, n: x.n, ips: x.ips.size, out: x.out, avgDwell: x.n ? Math.round(x.dwSum / x.n) : 0 }))
      .sort((a, b) => b.n - a.n),
    byCountry: [...ccMap.values()]
      .map((x) => ({ cc: x.cc, n: x.n, ips: x.ips.size, ai: x.ai, seo: x.seo }))
      .sort((a, b) => b.n - a.n)
      .slice(0, 25),
    topPages: [...pgMap.values()]
      .map((x) => ({ path: x.path, n: x.n, ai: x.ai, seo: x.seo, out: x.out, avgDwell: x.n ? Math.round(x.dwSum / x.n) : 0 }))
      .sort((a, b) => b.n - a.n)
      .slice(0, 30),
    topKeywords: [...kwMap.values()].sort((a, b) => b.n - a.n).slice(0, 30),
    topOutbound: [...outMap.entries()].map(([url, n]) => ({ url, n })).sort((a, b) => b.n - a.n).slice(0, 15),
    daily: [...dayMap.values()].map((d) => ({
      day: d.day, sessions: d.sessions, uniqueIps: d.ips.size, ai: d.ai, seo: d.seo, out: d.out, bots: d.bots, aiFetch: d.aiFetch,
    })),
    bots: {
      total: botTotal,
      aiFetch: aiFetchTotal,
      aiCrawl: aiSearchTotal,
      seoCrawl: seoBotTotal,
      err4xx: err4,
      err5xx: err5,
      uniqueCrawledPaths: pathBotMap.size,
      byBot: [...botMap.values()]
        .map((b) => ({ bot: b.bot, cat: b.cat, ok: b.ok, err: b.err, paths: b.paths.size }))
        .sort((a, b) => (b.ok + b.err) - (a.ok + a.err)),
      topCrawledPaths: [...pathBotMap.values()]
        .map((p) => ({ path: p.path, total: p.total, aiFetch: p.aiFetch, seo: p.seo, bots: [...p.bots].slice(0, 6) }))
        .sort((a, b) => (b.aiFetch * 4 + b.total) - (a.aiFetch * 4 + a.total))
        .slice(0, 40),
      recentFetches: recentFetches.slice(0, 40),
    },
    recentExternal: recentExt.slice(0, 60),
  });
}
