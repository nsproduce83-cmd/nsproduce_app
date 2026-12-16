"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

function sendTrack(payload: Record<string, string | undefined>) {
  const body = JSON.stringify(payload);
  try {
    if (typeof navigator !== "undefined" && navigator.sendBeacon) {
      const blob = new Blob([body], { type: "text/plain;charset=UTF-8" });
      navigator.sendBeacon("/track", blob);
      return;
    }
    fetch("/track", {
      method: "POST",
      body,
      keepalive: true,
      headers: { "Content-Type": "text/plain;charset=UTF-8" },
    }).catch(() => {});
  } catch {
    // 計測エラーは画面表示に影響させない
  }
}

export default function PageViewTracker() {
  const pathname = usePathname();

  useEffect(() => {
    if (!pathname || pathname.startsWith("/ns-console-4383")) return;

    // 同一セッション・同一ページの連打リロードを重複除外
    const key = `nsp_pv:${pathname}`;
    try {
      if (window.sessionStorage.getItem(key)) return;
      window.sessionStorage.setItem(key, "1");
    } catch {
      // sessionStorage 利用不可環境ではそのまま送信
    }

    const timer = setTimeout(() => {
      const newsMatch = pathname.match(/^\/news\/([^/]+)$/);
      const worksMatch = pathname.match(/^\/works\/([^/]+)$/);

      let articleType: "news" | "works" | "page" = "page";
      let articleId: string | undefined;

      if (newsMatch) {
        articleType = "news";
        articleId = newsMatch[1];
      } else if (worksMatch) {
        articleType = "works";
        articleId = worksMatch[1];
      }

      const rawTitle = document.title || pathname;
      const cleanTitle = rawTitle
        .replace(/\s*\|\s*(NEWS|WORKS)\s*\|\s*NSproduce.*$/, "")
        .replace(/\s*\|\s*NSproduce.*$/, "")
        .trim();

      sendTrack({
        eventType: "pageview",
        path: pathname,
        articleType,
        articleId,
        articleTitle: cleanTitle || pathname,
        referrer: document.referrer ? document.referrer.slice(0, 300) : undefined,
      });
    }, 450);

    return () => clearTimeout(timer);
  }, [pathname]);

  return null;
}
