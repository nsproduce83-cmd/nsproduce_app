"use server";

import { cookies } from "next/headers";
import {
  ADMIN_TURNSTILE_COOKIE,
  createTurnstilePassToken,
} from "@/libs/adminTurnstile";

export async function verifyAdminTurnstileAction(
  turnstileToken: string
): Promise<{ success: boolean; message?: string }> {
  const secretKey = process.env.TURNSTILE_SECRET_KEY;
  if (!secretKey) {
    return { success: true };
  }

  if (!turnstileToken) {
    return { success: false, message: "認証トークンが見つかりません。" };
  }

  try {
    const formData = new URLSearchParams();
    formData.append("secret", secretKey);
    formData.append("response", turnstileToken);

    const res = await fetch(
      "https://challenges.cloudflare.com/turnstile/v0/siteverify",
      {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: formData.toString(),
      }
    );

    const data = (await res.json()) as { success?: boolean };
    if (!data.success) {
      return {
        success: false,
        message: "セキュリティ認証に失敗しました。もう一度お試しください。",
      };
    }

    const cookieStore = await cookies();
    cookieStore.set(ADMIN_TURNSTILE_COOKIE, createTurnstilePassToken(), {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 10, // 10分
    });

    return { success: true };
  } catch (err) {
    console.error("Admin Turnstile verify error:", err);
    return {
      success: false,
      message: "認証サーバーとの通信に失敗しました。",
    };
  }
}
