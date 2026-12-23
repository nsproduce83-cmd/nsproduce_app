"use server";

import { headers } from "next/headers";
import { getPayloadClient, getServerAuthUser } from "@/libs/client";
import { parseUserAgent } from "@/utils/userAgent";

type SubscriptionInput = {
  endpoint: string;
  p256dh: string;
  auth: string;
};

// 主要ブラウザの Web Push エンドポイントホストのみ許可（SSRF 対策）
const ALLOWED_PUSH_HOST_SUFFIXES = [
  "fcm.googleapis.com",
  "android.googleapis.com",
  "updates.push.services.mozilla.com",
  ".push.apple.com",
  ".notify.windows.com",
  "push.services.mozilla.com",
  "web.push.apple.com",
];

function isValidPushEndpoint(endpoint: string): boolean {
  if (!endpoint || endpoint.length > 1000) return false;
  try {
    const parsed = new URL(endpoint);
    if (parsed.protocol !== "https:") return false;
    const host = parsed.hostname.toLowerCase();
    return ALLOWED_PUSH_HOST_SUFFIXES.some((suffix) =>
      suffix.startsWith(".")
        ? host.endsWith(suffix)
        : host === suffix || host.endsWith(`.${suffix}`)
    );
  } catch {
    return false;
  }
}

export async function subscribePushAction(
  input: SubscriptionInput
): Promise<{ success: boolean; message?: string }> {
  if (
    !input.endpoint ||
    !input.p256dh ||
    !input.auth ||
    input.p256dh.length > 256 ||
    input.auth.length > 256 ||
    !isValidPushEndpoint(input.endpoint)
  ) {
    return { success: false, message: "購読情報が不正です。" };
  }

  try {
    const [payload, user, headerList] = await Promise.all([
      getPayloadClient(),
      getServerAuthUser(),
      headers(),
    ]);

    const ua = headerList.get("user-agent") || "";
    const { device, os, browser } = parseUserAgent(ua);

    const existing = await payload.find({
      collection: "push-subscriptions",
      where: { endpoint: { equals: input.endpoint } },
      limit: 1,
      overrideAccess: true,
    });

    if (existing.docs[0]) {
      // 別ユーザーの認証済み購読を上書きしない
      const existingOwner = existing.docs[0].userEmail;
      if (existingOwner && user?.email && existingOwner !== user.email) {
        return { success: false, message: "購読情報を更新できませんでした。" };
      }

      await payload.update({
        collection: "push-subscriptions",
        id: existing.docs[0].id,
        data: {
          p256dh: input.p256dh,
          auth: input.auth,
          userEmail: user?.email ?? existing.docs[0].userEmail ?? undefined,
          device,
          os,
          browser,
        },
        overrideAccess: true,
      });
    } else {
      await payload.create({
        collection: "push-subscriptions",
        data: {
          endpoint: input.endpoint,
          p256dh: input.p256dh,
          auth: input.auth,
          userEmail: user?.email ?? undefined,
          device,
          os,
          browser,
        },
        overrideAccess: true,
      });
    }

    return { success: true };
  } catch (err) {
    console.error("Push subscribe error:", err);
    return { success: false, message: "通知の登録に失敗しました。" };
  }
}

export async function unsubscribePushAction(
  endpoint: string
): Promise<{ success: boolean }> {
  if (!endpoint || !isValidPushEndpoint(endpoint)) return { success: true };

  try {
    const [payload, user] = await Promise.all([
      getPayloadClient(),
      getServerAuthUser(),
    ]);

    const existing = await payload.find({
      collection: "push-subscriptions",
      where: { endpoint: { equals: endpoint } },
      limit: 1,
      overrideAccess: true,
    });

    const target = existing.docs[0];
    if (!target) return { success: true };

    // ログインユーザーに紐づいている購読は、本人のみ解除可能にする
    if (target.userEmail && target.userEmail !== user?.email) {
      return { success: false };
    }

    await payload.delete({
      collection: "push-subscriptions",
      id: target.id,
      overrideAccess: true,
    });
    return { success: true };
  } catch (err) {
    console.error("Push unsubscribe error:", err);
    return { success: false };
  }
}
