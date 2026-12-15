"use server";

import { Resend } from "resend";
import { getPayloadClient } from "@/libs/client";

const resend = new Resend(process.env.RESEND_API_KEY);

export type ContactFormState = {
  success: boolean;
  message?: string;
  errors?: {
    name?: string;
    email?: string;
    inquiryType?: string;
    message?: string;
    privacy?: string; // ▼ 同意エラー用を追加
  };
};

export async function sendContactEmail(
  _prevState: ContactFormState,
  formData: FormData
): Promise<ContactFormState> {
  const name = String(formData.get("name") || "").trim();
  const company = String(formData.get("company") || "").trim();
  const email = String(formData.get("email") || "").trim();
  const inquiryType = String(formData.get("inquiryType") || "").trim();
  const message = String(formData.get("message") || "").trim();
  const privacy = formData.get("privacy") === "on"; // ▼ チェック状態を取得

  // バリデーション
  const errors: ContactFormState["errors"] = {};
  if (!name) errors.name = "お名前を入力してください。";
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.email = "正しいメールアドレスを入力してください。";
  }
  if (!inquiryType) errors.inquiryType = "お問い合わせ種別を選択してください。";
  if (!message) errors.message = "お問い合わせ内容を入力してください。";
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

  const mailFrom = process.env.MAIL_FROM || "onboarding@resend.dev";
  const adminEmail = process.env.ADMIN_EMAIL;

  if (!adminEmail) {
    return {
      success: false,
      message: "送信先メールアドレスが設定されていません。",
    };
  }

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
    await Promise.all([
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
