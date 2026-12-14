"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

function getSid(): string {
  try {
    const k = "ap_sid_v1";
    let v = sessionStorage.getItem(k);
    if (!v || v.length < 8) {
      v = Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
      sessionStorage.setItem(k, v);
    }
    return v;
  } catch {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
  }
}

function tagAilgnsHref(raw: string): string {
  try {
    const u = new URL(raw);
    if (!/^(www\.)?ailgns\.dev$/i.test(u.hostname)) return raw;
    if (!u.searchParams.has("from")) {
      u.searchParams.set("from", "anubispulse");
    }
    return u.toString();
  } catch {
    return raw;
  }
}

function sendPulse(payload: Record<string, unknown>) {
  try {
    const body = JSON.stringify(payload);
    if (navigator.sendBeacon) {
      const ok = navigator.sendBeacon("/api/pulse-m", new Blob([body], { type: "application/json" }));
      if (ok) return;
    }
    fetch("/api/pulse-m", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body,
      keepalive: true,
    }).catch(() => {});
  } catch {}
}

export default function PulseBeacon() {
  const pathname = usePathname() || "/";

  useEffect(() => {
    if (typeof window === "undefined") return;
    const host = window.location.hostname;
    if (host !== "anubispulse.com" && host !== "www.anubispulse.com") return;

    const sid = getSid();
    const startAt = Date.now();
    const pvKey = "ap_pv_v1";
    let pv = 1;
    try {
      pv = Math.min(99, (Number(sessionStorage.getItem(pvKey)) || 0) + 1);
      sessionStorage.setItem(pvKey, String(pv));
    } catch {}

    const sp = new URLSearchParams(window.location.search);
    const utm = sp.get("utm_source") || sp.get("from") || "";
    const q = sp.get("q") || sp.get("utm_term") || "";
    const lang = (pathname.split("/").filter(Boolean)[0] || "en").slice(0, 8);
    const dev = /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent) ? "mobile" : "desktop";

    sendPulse({
      sid,
      ev: "open",
      path: pathname,
      ref: document.referrer || "",
      utm,
      q,
      lang,
      dev,
      pv,
      dw: 0,
    });

    const flushHb = () => {
      const dw = Math.max(0, Math.round((Date.now() - startAt) / 1000));
      if (dw < 2) return;
      sendPulse({ sid, ev: "hb", path: pathname, pv, dw, lang, dev });
    };

    const timer = window.setTimeout(flushHb, 22000);
    const onVis = () => {
      if (document.visibilityState === "hidden") flushHb();
    };
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a) return;
      const href = a.getAttribute("href") || "";
      if (!/ailgns\.dev/i.test(href)) return;
      const tagged = tagAilgnsHref(a.href);
      if (tagged !== a.href) a.href = tagged;
      const dw = Math.max(0, Math.round((Date.now() - startAt) / 1000));
      sendPulse({ sid, ev: "out", path: pathname, pv, dw, lang, dev, outUrl: tagged });
    };

    document.addEventListener("visibilitychange", onVis);
    window.addEventListener("pagehide", flushHb);
    document.addEventListener("click", onClick, true);

    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("pagehide", flushHb);
      document.removeEventListener("click", onClick, true);
    };
  }, [pathname]);

  return null;
}
