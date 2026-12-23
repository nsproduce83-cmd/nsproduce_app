import { NextRequest, NextResponse } from "next/server";
import { getPayloadClient } from "@/libs/client";
import { parseUserAgent } from "@/utils/userAgent";

const ALLOWED_EVENTS = new Set([
  "pageview",
  "share_x",
  "share_fb",
  "share_line",
  "share_copy",
  "estimate_start",
  "estimate_complete",
  "estimate_contact",
  "estimate_copy",
  "estimate_submit",
] as const);

type AllowedEvent =
  | "pageview"
  | "share_x"
  | "share_fb"
  | "share_line"
  | "share_copy"
  | "estimate_start"
  | "estimate_complete"
  | "estimate_contact"
  | "estimate_copy"
  | "estimate_submit";

const BOT_UA_PATTERN =
  /bot|crawl|spider|slurp|lighthouse|pagespeed|headless|preview|facebookexternalhit|twitterbot|line-poker/i;

function extractClientIp(req: NextRequest): string | undefined {
  const xff = req.headers.get("x-forwarded-for");
  if (xff) {
    const first = xff.split(",")[0]?.trim();
    if (first) return first.slice(0, 64);
  }
  const realIp = req.headers.get("x-real-ip")?.trim();
  return realIp ? realIp.slice(0, 64) : undefined;
}

function extractVercelRegion(req: NextRequest): string | undefined {
  const country = req.headers.get("x-vercel-ip-country")?.trim();
  const cityRaw = req.headers.get("x-vercel-ip-city")?.trim();
  const city = cityRaw ? decodeURIComponent(cityRaw) : undefined;
  if (country && city) return `${country} / ${city}`;
  if (country) return country;
  return undefined;
}

export async function POST(req: NextRequest) {
  try {
    // ローカル開発環境・管理画面ログイン中のアクセスは計測から除外
    if (
      process.env.NODE_ENV !== "production" ||
      Boolean(req.cookies.get("payload-token")?.value)
    ) {
      return new NextResponse(null, { status: 204 });
    }

    const ua = req.headers.get("user-agent") || "";
    if (BOT_UA_PATTERN.test(ua)) {
      return new NextResponse(null, { status: 204 });
    }

    // 外部サイトからの直叩きスパムを除外（同一オリジンからのリクエストのみ計測）
    const secFetchSite = req.headers.get("sec-fetch-site");
    if (secFetchSite && secFetchSite !== "same-origin") {
      return new NextResponse(null, { status: 204 });
    }
    const origin = req.headers.get("origin");
    if (origin && origin !== req.nextUrl.origin) {
      return new NextResponse(null, { status: 204 });
    }

    const raw = await req.text();
    if (!raw || raw.length > 4096) {
      return new NextResponse(null, { status: 204 });
    }

    const data = JSON.parse(raw) as {
      eventType?: string;
      path?: string;
      articleType?: string;
      articleId?: string;
      articleTitle?: string;
      referrer?: string;
    };

    const eventType = data.eventType as AllowedEvent | undefined;
    const path = typeof data.path === "string" ? data.path.slice(0, 200) : "";

    if (
      !eventType ||
      !ALLOWED_EVENTS.has(eventType) ||
      !path.startsWith("/") ||
      path.startsWith("/ns-console-4383") ||
      path.startsWith("/api")
    ) {
      return new NextResponse(null, { status: 204 });
    }

    const articleType =
      data.articleType === "news" ||
      data.articleType === "works" ||
      data.articleType === "page"
        ? data.articleType
        : "page";

    const { device, os, browser } = parseUserAgent(ua);
    const ipAddress = extractClientIp(req);
    const region = extractVercelRegion(req);
    const referrer =
      typeof data.referrer === "string" && data.referrer.trim()
        ? data.referrer.trim().slice(0, 300)
        : undefined;

    const payload = await getPayloadClient();
    await payload.create({
      collection: "analytics-events",
      data: {
        eventType,
        path,
        articleType,
        articleId:
          typeof data.articleId === "string"
            ? data.articleId.slice(0, 64)
            : undefined,
        articleTitle:
          typeof data.articleTitle === "string"
            ? data.articleTitle.slice(0, 160)
            : undefined,
        ipAddress,
        region,
        device,
        browser,
        os,
        referrer,
        userAgent: ua ? ua.slice(0, 500) : undefined,
      },
      overrideAccess: true,
    });

    return new NextResponse(null, { status: 204 });
  } catch {
    return new NextResponse(null, { status: 204 });
  }
}
