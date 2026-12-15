import { NextRequest, NextResponse } from "next/server";
import { getPayloadClient } from "@/libs/client";

const ALLOWED_EVENTS = new Set([
  "pageview",
  "share_x",
  "share_fb",
  "share_line",
  "share_copy",
] as const);

type AllowedEvent =
  | "pageview"
  | "share_x"
  | "share_fb"
  | "share_line"
  | "share_copy";

const BOT_UA_PATTERN =
  /bot|crawl|spider|slurp|lighthouse|pagespeed|headless|preview|facebookexternalhit|twitterbot|line-poker/i;

export async function POST(req: NextRequest) {
  try {
    const ua = req.headers.get("user-agent") || "";
    if (BOT_UA_PATTERN.test(ua)) {
      return new NextResponse(null, { status: 204 });
    }

    const raw = await req.text();
    if (!raw || raw.length > 2048) {
      return new NextResponse(null, { status: 204 });
    }

    const data = JSON.parse(raw) as {
      eventType?: string;
      path?: string;
      articleType?: string;
      articleId?: string;
      articleTitle?: string;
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
      },
      overrideAccess: true,
    });

    return new NextResponse(null, { status: 204 });
  } catch {
    return new NextResponse(null, { status: 204 });
  }
}
