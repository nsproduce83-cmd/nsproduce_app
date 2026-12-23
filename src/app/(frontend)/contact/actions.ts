"use server";

import { Resend } from "resend";
import { getPayloadClient } from "@/libs/client";

export type ContactFormState = {
  success: boolean;
  message?: string;
  errors?: {
    name?: string;
    company?: string;
    email?: string;
    inquiryType?: string;
    message?: string;
    privacy?: string;
    captcha?: string;
  };
};

async function verifyTurnstileToken(token: string): Promise<boolean> {
  const secretKey = process.env.TURNSTILE_SECRET_KEY;
  if (!secretKey) {
    return process.env.NODE_ENV !== "production";
  }
  if (!token) return false;

  try {
    const body = new URLSearchParams();
    body.append("secret", secretKey);
    body.append("response", token);

    const res = await fetch(
      "https://challenges.cloudflare.com/turnstile/v0/siteverify",
      {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: body.toString(),
      }
    );
    const data = (await res.json()) as { success?: boolean };
    return Boolean(data.success);
  } catch (err) {
    console.error("Contact Turnstile verify error:", err);
    return false;
  }
}

export async function sendContactEmail(
  _prevState: ContactFormState,
  formData: FormData
): Promise<ContactFormState> {
  const name = String(formData.get("name") || "").trim();
  const company = String(formData.get("company") || "").trim();
  const email = String(formData.get("email") || "").trim();
  const inquiryType = String(formData.get("inquiryType") || "").trim();
  const message = String(formData.get("message") || "").trim();
  const privacy = formData.get("privacy") === "on";
  const turnstileToken = String(formData.get("turnstileToken") || "").trim();

  // バリデーション
  const errors: ContactFormState["errors"] = {};
  if (!name) {
    errors.name = "お名前を入力してください。";
  } else if (name.length > 100) {
    errors.name = "お名前は100文字以内で入力してください。";
  }
  if (company.length > 100) {
    errors.company = "会社名・屋号は100文字以内で入力してください。";
  }
  if (
    !email ||
    email.length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  ) {
    errors.email = "正しいメールアドレスを入力してください。";
  }
  if (!inquiryType || inquiryType.length > 100) {
    errors.inquiryType = "お問い合わせ種別を選択してください。";
  }
  if (!message) {
    errors.message = "お問い合わせ内容を入力してください。";
  } else if (message.length > 5000) {
    errors.message = "お問い合わせ内容は5000文字以内で入力してください。";
  }
  if (!privacy) {
    errors.privacy = "プライバシーポリシーへの同意が必要です。";
  }

  if (Object.keys(errors).length > 0) {
    return {
      success: false,
      message: "入力内容に不備があります。赤字の項目をご確認ください。",
      errors,
    };
  }

  // Turnstile 認証チェック
  const captchaOk = await verifyTurnstileToken(turnstileToken);
  if (!captchaOk) {
    return {
      success: false,
      message: "セキュリティ認証に失敗しました。もう一度お試しください。",
      errors: { captcha: "認証チェックを完了してください。" },
    };
  }

  const mailFrom = process.env.MAIL_FROM || "onboarding@resend.dev";
  const adminEmail = process.env.ADMIN_EMAIL;
  const resendApiKey = process.env.RESEND_API_KEY;

  if (!adminEmail || !resendApiKey) {
    return {
      success: false,
      message: "送信先メールアドレスまたはメール設定が未完了です。",
    };
  }

  const resend = new Resend(resendApiKey);

  try {
    // 1. Payload CMS（Supabase Postgres）へお問い合わせ内容を保存
    try {
      const payload = await getPayloadClient();
      await payload.create({
        collection: "inquiries",
        data: {
          status: "new",
          name,
          company: company || undefined,
          email,
          inquiryType,
          message,
        },
        overrideAccess: true,
      });
    } catch (dbError) {
      // DB 保存で万が一エラーが出てもメール通知は継続する
      console.error("Contact inquiry save error:", dbError);
    }

    // 2. 管理者通知メール ＋ 自動返信メールを送信
    const [adminResult, replyResult] = await Promise.all([
      resend.emails.send({
        from: mailFrom,
        to: adminEmail,
        replyTo: email,
        subject: `【NSproduce】お問い合わせがありました（${name}様）`,
        text: `Webサイトのお問い合わせフォームより以下の内容を受け付けました。

■ お名前：${name}
■ 会社名・屋号：${company || "未入力"}
■ メールアドレス：${email}
■ お問い合わせ種別：${inquiryType}

■ お問い合わせ内容：
${message}
`,
      }),
      resend.emails.send({
        from: mailFrom,
        to: email,
        subject: "【NSproduce】お問い合わせありがとうございます",
        text: `${name} 様

この度は NSproduce へお問い合わせいただき、誠にありがとうございます。
以下の内容で受け付けいたしました。担当者より1〜3営業日以内にご連絡いたします。

--------------------------------------------------
■ お名前：${name}
■ 会社名・屋号：${company || "未入力"}
■ メールアドレス：${email}
■ お問い合わせ種別：${inquiryType}

■ お問い合わせ内容：
${message}
--------------------------------------------------

※このメールは自動送信されています。

NSproduce【フリーランスのWEB制作｜CMS構築】
https://www.nsproduce.com/
`,
      }),
    ]);

    if (adminResult.error) {
      console.error("Contact admin email error:", adminResult.error);
      return {
        success: false,
        message:
          "メールの送信中にエラーが発生しました。時間をおいて再度お試しください。",
      };
    }

    if (replyResult.error) {
      console.error("Contact auto-reply email error:", replyResult.error);
    }

    return {
      success: true,
      message: "お問い合わせを送信しました。",
    };
  } catch (error) {
    console.error("Contact email send error:", error);
    return {
      success: false,
      message:
        "メールの送信中にエラーが発生しました。時間をおいて再度お試しください。",
    };
  }
}
