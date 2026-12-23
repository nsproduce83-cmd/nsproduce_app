"use server";

import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { Resend } from "resend";
import { getPayloadClient } from "@/libs/client";

export async function deleteAccountAction(): Promise<{
  success: boolean;
  message?: string;
}> {
  const cookieStore = await cookies();
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options)
          );
        },
      },
    }
  );

  // 1. 現在ログイン中のユーザーを取得
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    return {
      success: false,
      message: "ログイン情報が確認できませんでした。再度ログインしてください。",
    };
  }

  const userEmail = user.email;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!serviceRoleKey) {
    return {
      success: false,
      message: "サーバー側の削除権限キーが設定されていません。",
    };
  }

  // 2. 管理者権限クライアントでユーザーを削除
  const supabaseAdmin = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    serviceRoleKey,
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    }
  );

  const { error: deleteError } = await supabaseAdmin.auth.admin.deleteUser(
    user.id
  );

  if (deleteError) {
    console.error("Account delete error:", deleteError);
    return {
      success: false,
      message: "退会処理中にエラーが発生しました。時間をおいてお試しください。",
    };
  }

  // 2.5 紐づくプッシュ通知購読の userEmail をクリーンアップ
  if (userEmail) {
    try {
      const payload = await getPayloadClient();
      await payload.delete({
        collection: "push-subscriptions",
        where: { userEmail: { equals: userEmail } },
        overrideAccess: true,
      });
    } catch (cleanupErr) {
      console.error("Push subscription cleanup error:", cleanupErr);
    }
  }

  // 3. 退会完了メール（会員宛て ＋ 管理者通知）を送信
  const mailFrom = process.env.MAIL_FROM || "onboarding@resend.dev";
  const adminEmail = process.env.ADMIN_EMAIL;
  const resendApiKey = process.env.RESEND_API_KEY;

  if (resendApiKey) {
    const resend = new Resend(resendApiKey);
    try {
      const emailTasks: Promise<unknown>[] = [];

      // ご本人への退会完了メール
      if (userEmail) {
        emailTasks.push(
          resend.emails
            .send({
              from: mailFrom,
              to: userEmail,
              subject: "【NSproduce】会員退会手続き完了のお知らせ",
              text: `NSproduce をご利用いただき、誠にありがとうございました。

以下のアカウントの退会（削除）手続きが完了いたしましたのでお知らせいたします。

■ 退会完了アカウント：${userEmail}

これまでご利用いただきありがとうございました。
またのご利用を心よりお待ちしております。

--------------------------------------------------
※このメールは自動送信されています。

NSproduce【フリーランスのWEB制作｜CMS構築】
https://www.nsproduce.com/

`,
            })
            .then(({ error }) => {
              if (error) console.error("Withdrawal user email error:", error);
            })
        );
      }

      // 管理者への退会通知メール（任意）
      if (adminEmail && userEmail) {
        emailTasks.push(
          resend.emails
            .send({
              from: mailFrom,
              to: adminEmail,
              subject: `【NSproduce】会員退会通知（${userEmail}）`,
              text: `以下の会員アカウントが退会（削除）されました。

■ 退会メールアドレス：${userEmail}
※必要に応じて Payload CMS の事前承認リスト（allowed-members）のステータスもご確認ください。
`,
            })
            .then(({ error }) => {
              if (error) console.error("Withdrawal admin email error:", error);
            })
        );
      }

      if (emailTasks.length > 0) {
        await Promise.all(emailTasks);
      }
    } catch (mailError) {
      // メール送信で万が一エラーが出ても退会処理自体は成功扱いとする
      console.error("Withdrawal email error:", mailError);
    }
  }

  // 4. サーバー側セッションを破棄
  await supabase.auth.signOut();

  return { success: true };
}
