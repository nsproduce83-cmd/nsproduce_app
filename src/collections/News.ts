import type { CollectionConfig, Where } from "payload";
import { safeRevalidateTags } from "../libs/revalidate.ts";
import { sendPushNotificationToAll } from "../libs/webpush.ts";

export const News: CollectionConfig = {
  slug: "news",
  labels: {
    singular: "お知らせ",
    plural: "お知らせ",
  },
  admin: {
    group: "メニュー",
    useAsTitle: "title",
    defaultColumns: ["title", "_status", "category", "likes", "membersOnly", "publishedAt"],
  },
  versions: {
    drafts: true,
  },
  access: {
    // REST API では未認証時に会員限定記事・未公開下書きを返さない（Next.js サーバー側は Local API 経由で取得）
    read: ({ req: { user } }): boolean | Where => {
      if (user) return true;
      return {
        and: [
          {
            membersOnly: {
              not_equals: true,
            },
          },
          {
            _status: {
              equals: "published",
            },
          },
        ],
      };
    },
  },
  hooks: {
    afterChange: [
      async ({ doc, previousDoc, req }) => {
        await safeRevalidateTags(["news"]);
        const isNewlyPublished =
          doc._status === "published" && previousDoc?._status !== "published";
        if (isNewlyPublished) {
          const isRestricted = Boolean(doc.membersOnly);
          await sendPushNotificationToAll(req.payload, {
            title: isRestricted
              ? "NSproduce｜会員限定のお知らせ"
              : "NSproduce｜お知らせ更新",
            body: isRestricted
              ? "会員限定の新しいお知らせが公開されました。ログインしてご確認ください。"
              : String(doc.title || "新しいお知らせが公開されました。"),
            url: isRestricted ? "/news" : `/news/${doc.id}`,
          });
        }
      },
    ],
    afterDelete: [
      async () => {
        await safeRevalidateTags(["news"]);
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
      name: "content",
      label: "本文",
      type: "richText",
    },
    {
      name: "category",
      label: "カテゴリー",
      type: "relationship",
      relationTo: "categories",
      admin: {
        position: "sidebar",
      },
    },
    {
      name: "membersOnly",
      label: "会員限定",
      type: "checkbox",
      defaultValue: false,
      admin: {
        position: "sidebar",
      },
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
      name: "likes",
      label: "いいね数",
      type: "number",
      defaultValue: 0,
      min: 0,
      admin: {
        position: "sidebar",
        readOnly: true,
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
