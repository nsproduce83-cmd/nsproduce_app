export type TrackEventType =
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

export type TrackEventPayload = {
  eventType: TrackEventType;
  path: string;
  articleType?: "news" | "works" | "page";
  articleId?: string;
  articleTitle?: string;
  referrer?: string;
};

export function sendTrackEvent(payload: TrackEventPayload): void {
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
