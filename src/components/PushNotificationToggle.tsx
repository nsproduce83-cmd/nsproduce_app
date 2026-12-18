"use client";

import { useEffect, useState } from "react";
import {
  subscribePushAction,
  unsubscribePushAction,
} from "@/app/(frontend)/actions/push";

type Props = {
  variant?: "bar" | "card";
};

type SupportState =
  | "checking"
  | "ready"
  | "denied"
  | "ios-browser"
  | "missing-config"
  | "unsupported";

function urlBase64ToUint8Array(base64String: string): Uint8Array<ArrayBuffer> {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const rawData = window.atob(base64);
  const buffer = new ArrayBuffer(rawData.length);
  const outputArray = new Uint8Array(buffer);
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

export default function PushNotificationToggle({ variant = "bar" }: Props) {
  const [support, setSupport] = useState<SupportState>("checking");
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [isBusy, setIsBusy] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    const checkStatus = async () => {
      if (typeof window === "undefined") return;

      const isIOS =
        /iPad|iPhone|iPod/.test(navigator.userAgent) ||
        (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
      const isStandalone =
        window.matchMedia("(display-mode: standalone)").matches ||
        Boolean((navigator as Navigator & { standalone?: boolean }).standalone);

      if (!process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY) {
        setSupport("missing-config");
        return;
      }

      if (isIOS && !isStandalone) {
        setSupport("ios-browser");
        return;
      }

      if (
        !("serviceWorker" in navigator) ||
        !("PushManager" in window) ||
        !("Notification" in window)
      ) {
        setSupport("unsupported");
        return;
      }

      if (Notification.permission === "denied") {
        setSupport("denied");
        return;
      }

      try {
        const reg =
          (await navigator.serviceWorker.getRegistration("/")) ??
          (await navigator.serviceWorker.getRegistration());
        if (reg) {
          const existing = await reg.pushManager.getSubscription();
          setIsSubscribed(Boolean(existing));
          // 既に購読済みの端末はセッション1回だけサーバーへ同期（端末情報・ログイン後のuserEmail補完）
          if (existing) {
            const syncKey = `nsp_push_synced:${existing.endpoint.slice(-16)}`;
            const alreadySynced = (() => {
              try {
                return Boolean(window.sessionStorage.getItem(syncKey));
              } catch {
                return false;
              }
            })();
            if (!alreadySynced) {
              const json = existing.toJSON();
              const p256dh = json.keys?.p256dh || "";
              const auth = json.keys?.auth || "";
              if (p256dh && auth) {
                subscribePushAction({
                  endpoint: existing.endpoint,
                  p256dh,
                  auth,
                })
                  .then((res) => {
                    if (res.success) {
                      try {
                        window.sessionStorage.setItem(syncKey, "1");
                      } catch {
                        // noop
                      }
                    }
                  })
                  .catch(() => {});
              }
            }
          }
        }
        setSupport("ready");
      } catch {
        setSupport("ready");
      }
    };

    checkStatus();
  }, []);

  const handleToggle = async () => {
    if (isBusy || support !== "ready") return;
    setIsBusy(true);
    setFeedback(null);

    try {
      const reg = await navigator.serviceWorker.register("/sw.js");
      await navigator.serviceWorker.ready;

      if (isSubscribed) {
        const existing = await reg.pushManager.getSubscription();
        if (existing) {
          const endpoint = existing.endpoint;
          await existing.unsubscribe();
          await unsubscribePushAction(endpoint);
        }
        setIsSubscribed(false);
        setFeedback("更新通知をオフにしました。");
      } else {
        const permission = await Notification.requestPermission();
        if (permission !== "granted") {
          setSupport(permission === "denied" ? "denied" : "ready");
          setFeedback("通知が許可されませんでした。");
          setIsBusy(false);
          return;
        }

        const vapidKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY!;
        const subscription = await reg.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: urlBase64ToUint8Array(vapidKey),
        });

        const json = subscription.toJSON();
        const p256dh = json.keys?.p256dh || "";
        const auth = json.keys?.auth || "";

        const result = await subscribePushAction({
          endpoint: subscription.endpoint,
          p256dh,
          auth,
        });

        if (result.success) {
          setIsSubscribed(true);
          setFeedback("更新通知をオンにしました。");
        } else {
          await subscription.unsubscribe();
          setFeedback(result.message || "通知の登録に失敗しました。");
        }
      }
    } catch (err) {
      console.error("Push toggle error:", err);
      setFeedback("通知設定の切り替えに失敗しました。");
    } finally {
      setIsBusy(false);
    }
  };

  const statusMessage = (() => {
    if (support === "checking") {
      return "通知設定を確認しています...";
    }
    if (support === "missing-config") {
      return "現在プッシュ通知の設定準備中です。";
    }
    if (support === "ios-browser") {
      return "iPhone / iPad では「ホーム画面に追加」したアプリから開くと通知をオンにできます。";
    }
    if (support === "denied") {
      return "ブラウザの設定で通知がブロックされています。サイト設定から許可してください。";
    }
    if (support === "unsupported") {
      return "お使いのブラウザ・端末ではプッシュ通知に対応していません。";
    }
    return (
      feedback ||
      (isSubscribed
        ? "お知らせ・制作実績が公開された際に通知をお届けします。"
        : "オンにすると最新のお知らせ・制作実績の公開をお知らせします。")
    );
  })();

  return (
    <div className={`c-push-toggle c-push-toggle--${variant}`}>
      <div className="c-push-toggle__info">
        <span className="c-push-toggle__icon" aria-hidden="true">
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
            <path d="M13.73 21a2 2 0 0 1-3.46 0" />
          </svg>
        </span>
        <div className="c-push-toggle__text">
          <p className="c-push-toggle__title">更新情報のプッシュ通知</p>
          <p className="c-push-toggle__desc">{statusMessage}</p>
        </div>
      </div>

      {support === "ready" && (
        <button
          type="button"
          role="switch"
          aria-checked={isSubscribed}
          aria-label="更新情報のプッシュ通知を切り替える"
          disabled={isBusy}
          onClick={handleToggle}
          className={`c-push-toggle__switch ${isSubscribed ? "is-on" : ""}`}
        >
          <span className="c-push-toggle__knob" />
        </button>
      )}
    </div>
  );
}
