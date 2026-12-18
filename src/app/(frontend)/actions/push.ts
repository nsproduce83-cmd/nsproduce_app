"use server";

import { headers } from "next/headers";
import { getPayloadClient, getServerAuthUser } from "@/libs/client";
import { parseUserAgent } from "@/utils/userAgent";

type SubscriptionInput = {
  endpoint: string;
  p256dh: string;
  auth: string;
};

export async function subscribePushAction(
  input: SubscriptionInput
): Promise<{ success: boolean; message?: string }> {
  if (!input.endpoint || !input.p256dh || !input.auth) {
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
  if (!endpoint) return { success: true };

  try {
    const payload = await getPayloadClient();
    await payload.delete({
      collection: "push-subscriptions",
      where: { endpoint: { equals: endpoint } },
      overrideAccess: true,
    });
    return { success: true };
  } catch (err) {
    console.error("Push unsubscribe error:", err);
    return { success: false };
  }
}
