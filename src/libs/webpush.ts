import * as webpush from "web-push";
import type { Payload } from "payload";

export type PushMessagePayload = {
  title: string;
  body: string;
  url: string;
};

let vapidConfigured = false;

function ensureVapidConfigured(): boolean {
  if (vapidConfigured) return true;

  const publicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
  const privateKey = process.env.VAPID_PRIVATE_KEY;
  const subject = process.env.VAPID_SUBJECT || "https://www.nsproduce.com";

  if (!publicKey || !privateKey) {
    return false;
  }

  webpush.setVapidDetails(subject, publicKey, privateKey);
  vapidConfigured = true;
  return true;
}

export async function sendPushNotificationToAll(
  payload: Payload,
  message: PushMessagePayload
) {
  if (!ensureVapidConfigured()) {
    return;
  }

  try {
    const { docs: subscriptions } = await payload.find({
      collection: "push-subscriptions",
      limit: 1000,
      overrideAccess: true,
    });

    if (subscriptions.length === 0) return;

    const jsonPayload = JSON.stringify(message);

    await Promise.allSettled(
      subscriptions.map(async (sub) => {
        try {
          await webpush.sendNotification(
            {
              endpoint: sub.endpoint,
              keys: {
                p256dh: sub.p256dh,
                auth: sub.auth,
              },
            },
            jsonPayload
          );
        } catch (err: unknown) {
          const statusCode =
            typeof err === "object" && err !== null && "statusCode" in err
              ? Number((err as { statusCode?: number }).statusCode)
              : undefined;

          // 404 / 410 は端末側で購読解除・失効済みなので DB から自動削除
          if (statusCode === 404 || statusCode === 410) {
            await payload
              .delete({
                collection: "push-subscriptions",
                id: sub.id,
                overrideAccess: true,
              })
              .catch(() => {});
          } else {
            payload.logger.warn(
              { err, endpoint: sub.endpoint },
              "プッシュ通知の送信に失敗しました"
            );
          }
        }
      })
    );
  } catch (err) {
    payload.logger.warn({ err }, "プッシュ通知の一括送信に失敗しました");
  }
}

export async function sendPushNotificationToEmail(
  payload: Payload,
  email: string,
  message: PushMessagePayload
) {
  if (!ensureVapidConfigured() || !email) {
    return;
  }

  try {
    const { docs: subscriptions } = await payload.find({
      collection: "push-subscriptions",
      where: {
        userEmail: { equals: email.trim().toLowerCase() },
      },
      limit: 50,
      overrideAccess: true,
    });

    if (subscriptions.length === 0) return;

    const jsonPayload = JSON.stringify(message);

    await Promise.allSettled(
      subscriptions.map(async (sub) => {
        try {
          await webpush.sendNotification(
            {
              endpoint: sub.endpoint,
              keys: {
                p256dh: sub.p256dh,
                auth: sub.auth,
              },
            },
            jsonPayload
          );
        } catch (err: unknown) {
          const statusCode =
            typeof err === "object" && err !== null && "statusCode" in err
              ? Number((err as { statusCode?: number }).statusCode)
              : undefined;

          if (statusCode === 404 || statusCode === 410) {
            await payload
              .delete({
                collection: "push-subscriptions",
                id: sub.id,
                overrideAccess: true,
              })
              .catch(() => {});
          }
        }
      })
    );
  } catch (err) {
    payload.logger.warn({ err }, "管理者向けプッシュ通知の送信に失敗しました");
  }
}
