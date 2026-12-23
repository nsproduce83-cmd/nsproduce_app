import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { Resend } from "resend";
import { getPayloadClient } from "@/libs/client";
import { sendPushNotificationToEmail } from "@/libs/webpush";

const ADMIN_URL = "https://www.nsproduce.com/ns-console-4383";

const REMINDER_MESSAGES: Record<
  number,
  { subject: string; pushTitle: string; body: string }
> = {
  7: {
    subject: "【NSproduce】更新から7日経ちました（そろそろお水ほしい頃です）",
    pushTitle: "NSproduce｜更新から7日経過",
    body: "前回の記事公開から7日が経ちました。ホームページの植物がそろそろお水（新しい記事）を欲しがっています。近況やお知らせを1本書いてみませんか？",
  },
  21: {
    subject: "【NSproduce】ピンチ！あと9日で植物が枯れてしまいます",
    pushTitle: "NSproduce｜ピンチ！あと9日",
    body: "前回の記事公開から21日が経ちました。あと9日更新がないと、管理画面の育成ステータスが枯れて Lv.1 に戻ってしまいます。今のうちに1本公開しましょう！",
  },
  28: {
    subject: "【NSproduce】最終警告：あと2日で植物が枯れてしまいます！",
    pushTitle: "NSproduce｜あと2日で枯れます！",
    body: "前回の記事公開から28日が経ちました。あと2日で植物が枯れて Lv.1 にリセットされます！ぜひ新しい記事を公開してお水をあげてください。",
  },
  30: {
    subject: "【NSproduce】30日間更新がなかったため植物が枯れてしまいました",
    pushTitle: "NSproduce｜植物が枯れてしまいました",
    body: "30日間更新がなかったため、管理画面の植物が枯れて Lv.1 に戻ってしまいました。新しい記事を1本公開すると、また1から元気に育て直せます！",
  },
};

export async function GET(req: NextRequest) {
  const cronSecret = process.env.CRON_SECRET;
  if (!cronSecret) {
    console.error("CRON_SECRET is not configured");
    return NextResponse.json(
      { error: "Cron secret not configured" },
      { status: 500 }
    );
  }

  const authHeader = req.headers.get("authorization") || "";
  const expectedHeader = `Bearer ${cronSecret}`;
  const authBuf = Buffer.from(authHeader, "utf8");
  const expectedBuf = Buffer.from(expectedHeader, "utf8");
  if (
    authBuf.length !== expectedBuf.length ||
    !crypto.timingSafeEqual(authBuf, expectedBuf)
  ) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const payload = await getPayloadClient();

    const [latestNews, latestWorks] = await Promise.all([
      payload.find({
        collection: "news",
        where: { _status: { equals: "published" } },
        sort: "-publishedAt",
        limit: 1,
        depth: 0,
        overrideAccess: true,
      }),
      payload.find({
        collection: "works",
        where: { _status: { equals: "published" } },
        sort: "-publishedAt",
        limit: 1,
        depth: 0,
        overrideAccess: true,
      }),
    ]);

    const timestamps: number[] = [];
    for (const doc of [...latestNews.docs, ...latestWorks.docs]) {
      const raw = doc.publishedAt || doc.updatedAt || doc.createdAt;
      if (raw) {
        const t = new Date(raw).getTime();
        if (!Number.isNaN(t)) timestamps.push(t);
      }
    }

    if (timestamps.length === 0) {
      return NextResponse.json({ skipped: true, reason: "no_published_docs" });
    }

    const latestMs = Math.max(...timestamps);
    const daysSinceLastUpdate = Math.max(
      0,
      Math.floor((Date.now() - latestMs) / (24 * 60 * 60 * 1000))
    );

    const reminder = REMINDER_MESSAGES[daysSinceLastUpdate];
    if (!reminder) {
      return NextResponse.json({
        sent: false,
        daysSinceLastUpdate,
      });
    }

    const adminEmail = process.env.ADMIN_EMAIL;
    const mailFrom = process.env.MAIL_FROM || "onboarding@resend.dev";
    const resendKey = process.env.RESEND_API_KEY;

    const tasks: Promise<unknown>[] = [];

    let emailSent = false;

    if (adminEmail && resendKey) {
      const resend = new Resend(resendKey);
      tasks.push(
        resend.emails
          .send({
            from: mailFrom,
            to: adminEmail,
            subject: reminder.subject,
            text: `${reminder.body}

▼ 管理画面を開く
${ADMIN_URL}

--------------------------------------------------
※このメールは NSproduce ホームページ育成リマインダーより自動送信されています。
https://www.nsproduce.com/
`,
          })
          .then(({ error }) => {
            if (error) {
              console.error("Growth reminder email send failed:", error);
            } else {
              emailSent = true;
            }
          })
      );
    }

    if (adminEmail) {
      tasks.push(
        sendPushNotificationToEmail(payload, adminEmail, {
          title: reminder.pushTitle,
          body: reminder.body,
          url: "/ns-console-4383",
        })
      );
    }

    await Promise.allSettled(tasks);

    return NextResponse.json({
      sent: true,
      daysSinceLastUpdate,
      notifiedEmail: emailSent,
    });
  } catch (err) {
    console.error("Growth reminder cron error:", err);
    return NextResponse.json(
      { error: "Cron execution failed" },
      { status: 500 }
    );
  }
}
