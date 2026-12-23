"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/utils/supabase/client";

// 自動ログアウトまでの無操作時間（ミリ秒）
// 例：30分 = 30 * 60 * 1000（テスト時は 10 * 1000 で10秒にして確認できます）
const IDLE_TIMEOUT_MS = 30 * 60 * 1000;

export default function SessionTimeout() {
  const router = useRouter();
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastActivityRef = useRef<number>(0);

  useEffect(() => {
    lastActivityRef.current = Date.now();
    const supabase = createClient();
    let isLoggedIn = false;

    const clearTimer = () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };

    const handleAutoLogout = async () => {
      clearTimer();
      await supabase.auth.signOut();
      router.push("/login?timeout=1");
      router.refresh();
    };

    const resetTimer = () => {
      if (!isLoggedIn) return;
      clearTimer();
      timerRef.current = setTimeout(handleAutoLogout, IDLE_TIMEOUT_MS);
    };

    // 操作イベントの検知（負荷軽減のため1秒に1回までタイマーリセット）
    const onUserActivity = () => {
      const now = Date.now();
      if (now - lastActivityRef.current > 1000) {
        lastActivityRef.current = now;
        resetTimer();
      }
    };

    // スリープ復帰や別タブから戻った時の経過時間チェック
    const onVisibilityChange = () => {
      if (document.visibilityState === "visible" && isLoggedIn) {
        if (Date.now() - lastActivityRef.current >= IDLE_TIMEOUT_MS) {
          handleAutoLogout();
        } else {
          resetTimer();
        }
      }
    };

    const events = [
      "mousedown",
      "mousemove",
      "keydown",
      "scroll",
      "touchstart",
    ];

    // 初回ログイン状態チェック（未ログイン時は通信をスキップ）
    if (document.cookie.includes("sb-")) {
      supabase.auth.getUser().then(({ data: { user } }) => {
        isLoggedIn = !!user;
        if (isLoggedIn) {
          lastActivityRef.current = Date.now();
          resetTimer();
        }
      });
    }

    // ログイン・ログアウトの状態変化に連動
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      isLoggedIn = !!session?.user;
      if (isLoggedIn) {
        lastActivityRef.current = Date.now();
        resetTimer();
      } else {
        clearTimer();
      }
    });

    events.forEach((event) =>
      window.addEventListener(event, onUserActivity, { passive: true })
    );
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      clearTimer();
      subscription.unsubscribe();
      events.forEach((event) =>
        window.removeEventListener(event, onUserActivity)
      );
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [router]);

  return null;
}
