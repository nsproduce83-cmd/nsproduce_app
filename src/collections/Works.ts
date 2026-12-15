import type { CollectionConfig } from "payload";
import { safeRevalidateTags } from "../libs/revalidate.ts";
import { sendPushNotificationToAll } from "../libs/webpush.ts";

export const Works: CollectionConfig = {
  slug: "works",
  labels: {
    singular: "制作実績",
    plural: "制作実績",
  },
  admin: {
    group: "メニュー",
    useAsTitle: "title",
    defaultColumns: ["title", "_status", "category", "publishedAt", "updatedAt"],
  },
  versions: {
    drafts: true,
  },
  access: {
    // 制作実績は会員限定のため、REST API からの未認証アクセスを遮断（Next.js サーバー側は Local API 経由で取得）
    read: ({ req: { user } }) => Boolean(user),
  },
  hooks: {
    afterChange: [
      async ({ doc, previousDoc, req }) => {
        await safeRevalidateTags(["works"]);
        const isNewlyPublished =
          doc._status === "published" && previousDoc?._status !== "published";
        if (isNewlyPublished) {
          await sendPushNotificationToAll(req.payload, {
            title: "NSproduce｜制作実績を公開しました",
            body: "新しい会員限定の制作実績が公開されました。ログインしてご覧ください。",
            url: `/works/${doc.id}`,
          });
        }
      },
    ],
    afterDelete: [
      async () => {
        await safeRevalidateTags(["works"]);
      },
    ],
  },
  fields: [
    {
      name: "title",
      label: "タイトル",
      type: "text",
      required: true,
    },
    {
      name: "body",
      label: "本文",
      type: "textarea",
    },
    {
      name: "image",
      label: "メイン画像",
      type: "upload",
      relationTo: "media",
    },
    {
      name: "detail",
      label: "詳細項目",
      type: "array",
      labels: {
        singular: "詳細項目",
        plural: "詳細項目",
      },
      fields: [
        {
          name: "title",
          label: "項目名",
          type: "text",
        },
        {
          name: "body",
          label: "内容",
          type: "textarea",
        },
      ],
    },
    {
      name: "link",
      label: "サイトURL",
      type: "text",
    },
    {
      name: "category",
      label: "カテゴリー",
      type: "text",
      hasMany: true,
    },
    {
      name: "publishedAt",
      label: "公開日時",
      type: "date",
      defaultValue: () => new Date().toISOString(),
      admin: {
        position: "sidebar",
        date: {
          pickerAppearance: "dayAndTime",
        },
      },
    },
    {
      name: "legacyId",
      label: "microCMS ID（移行用）",
      type: "text",
      unique: true,
      index: true,
      admin: {
        position: "sidebar",
        readOnly: true,
      },
    },
  ],
};
