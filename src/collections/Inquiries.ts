import type { CollectionConfig } from "payload";
import { Resend } from "resend";

const REPLY_FOOTER = `

--------------------------------------------------
※このメールは送信専用アドレスから配信されているため、
　このメールに直接返信することはできません。
お手数ですが、再度お問い合わせされる際は下記のお問い合わせフォームからお願いいたします。
https://www.nsproduce.com/contact

NSproduce【フリーランスのWEB制作｜CMS構築】
https://www.nsproduce.com/
`;

export const Inquiries: CollectionConfig = {
  slug: "inquiries",
  labels: {
    singular: "お問い合わせ",
    plural: "お問い合わせ",
  },
  admin: {
    group: "メニュー",
    useAsTitle: "name",
    defaultColumns: ["status", "name", "company", "inquiryType", "createdAt"],
  },
  access: {
    // 個人情報を含むため、REST API からは管理画面ログイン済みユーザーのみアクセス許可
    // create は false にして管理画面の「新規作成」ボタンを非表示（/contact フォームからは overrideAccess: true で保存）
    read: ({ req: { user } }) => Boolean(user),
    create: () => false,
    update: ({ req: { user } }) => Boolean(user),
    delete: ({ req: { user } }) => Boolean(user),
  },
  endpoints: [
    {
      path: "/:id/reply",
      method: "post",
      handler: async (req) => {
        if (!req.user) {
          return Response.json({ error: "認証が必要です。" }, { status: 401 });
        }

        const id = req.routeParams?.id;
        const numericId = Number(id);
        if (!id || !Number.isInteger(numericId) || numericId <= 0) {
          return Response.json({ error: "ID が不正です。" }, { status: 400 });
        }

        const payloadBody = (await req.json?.().catch(() => ({}))) as {
          subject?: string;
          body?: string;
        };
        const subject = String(payloadBody?.subject || "").trim();
        const body = String(payloadBody?.body || "").trim();

        if (!subject || !body) {
          return Response.json(
            { error: "件名と返信本文を入力してください。" },
            { status: 400 }
          );
        }

        let inquiry;
        try {
          inquiry = await req.payload.findByID({
            collection: "inquiries",
            id: numericId,
            overrideAccess: true,
          });
        } catch {
          return Response.json(
            { error: "お問い合わせが見つかりません。" },
            { status: 404 }
          );
        }

        if (!inquiry || !inquiry.email) {
          return Response.json(
            { error: "お問い合わせが見つかりません。" },
            { status: 404 }
          );
        }

        const apiKey = process.env.RESEND_API_KEY;
        if (!apiKey) {
          return Response.json(
            { error: "RESEND_API_KEY が設定されていません。" },
            { status: 500 }
          );
        }

        const resend = new Resend(apiKey);
        const mailFrom = process.env.MAIL_FROM || "onboarding@resend.dev";

        const { error: sendError } = await resend.emails.send({
          from: mailFrom,
          to: inquiry.email,
          subject,
          text: `${body}${REPLY_FOOTER}`,
        });

        if (sendError) {
          req.payload.logger.error({ sendError }, "Inquiry reply email failed");
          return Response.json(
            { error: "メール送信に失敗しました。" },
            { status: 500 }
          );
        }

        const existingReplies = Array.isArray(inquiry.replies)
          ? inquiry.replies.map((r) => ({
              sentAt: r.sentAt,
              subject: r.subject,
              body: r.body,
            }))
          : [];

        await req.payload.update({
          collection: "inquiries",
          id: inquiry.id,
          data: {
            status: inquiry.status === "new" ? "done" : inquiry.status,
            replies: [
              ...existingReplies,
              {
                sentAt: new Date().toISOString(),
                subject,
                body,
              },
            ],
          },
          overrideAccess: true,
        });

        return Response.json({ success: true });
      },
    },
  ],
  fields: [
    {
      name: "status",
      label: "対応ステータス",
      type: "select",
      defaultValue: "new",
      required: true,
      options: [
        { label: "未対応", value: "new" },
        { label: "対応中", value: "in_progress" },
        { label: "対応済み", value: "done" },
      ],
      admin: {
        position: "sidebar",
      },
    },
    {
      name: "name",
      label: "お名前",
      type: "text",
      required: true,
      admin: {
        readOnly: true,
      },
    },
    {
      name: "company",
      label: "会社名・屋号",
      type: "text",
      admin: {
        readOnly: true,
      },
    },
    {
      name: "email",
      label: "メールアドレス",
      type: "email",
      required: true,
      admin: {
        readOnly: true,
      },
    },
    {
      name: "inquiryType",
      label: "お問い合わせ種別",
      type: "text",
      required: true,
      admin: {
        readOnly: true,
      },
    },
    {
      name: "message",
      label: "お問い合わせ内容",
      type: "textarea",
      required: true,
      admin: {
        readOnly: true,
      },
    },
    {
      name: "replyBox",
      type: "ui",
      admin: {
        components: {
          Field: "./components/payload/InquiryReplyBox.tsx#InquiryReplyBox",
        },
      },
    },
    {
      name: "replies",
      label: "返信履歴",
      labels: {
        singular: "返信",
        plural: "返信履歴",
      },
      type: "array",
      admin: {
        readOnly: true,
        description: "管理画面から送信した返信メールの履歴です",
      },
      fields: [
        {
          name: "sentAt",
          label: "送信日時",
          type: "date",
          admin: {
            date: {
              pickerAppearance: "dayAndTime",
            },
          },
        },
        {
          name: "subject",
          label: "件名",
          type: "text",
        },
        {
          name: "body",
          label: "返信本文",
          type: "textarea",
        },
      ],
    },
    {
      name: "adminNote",
      label: "管理者メモ",
      type: "textarea",
      admin: {
        position: "sidebar",
        description:
          "対応履歴や見積もりメモなどを記録できます（ユーザーには非公開）",
      },
    },
  ],
};
