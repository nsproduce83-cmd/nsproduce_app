import type { CollectionConfig } from "payload";
import { safeRevalidateTags } from "../libs/revalidate.ts";

export const News: CollectionConfig = {
  slug: "news",
  labels: {
    singular: "お知らせ",
    plural: "お知らせ",
  },
  admin: {
    group: "メニュー",
    useAsTitle: "title",
    defaultColumns: ["title", "category", "membersOnly", "publishedAt"],
  },
  access: {
    // REST API では未認証時に会員限定記事を返さない（Next.js サーバー側は Local API 経由で取得）
    read: ({ req: { user } }) => {
      if (user) return true;
      return {
        membersOnly: {
          not_equals: true,
        },
      };
    },
  },
  hooks: {
    afterChange: [
      () => {
        safeRevalidateTags(["news"]);
      },
    ],
    afterDelete: [
      () => {
        safeRevalidateTags(["news"]);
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
