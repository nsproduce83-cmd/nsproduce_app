import type { CollectionConfig } from "payload";

export const AnalyticsEvents: CollectionConfig = {
  slug: "analytics-events",
  labels: {
    singular: "アクセスログ",
    plural: "アクセスログ",
  },
  admin: {
    group: "管理・設定",
    useAsTitle: "path",
    defaultColumns: [
      "eventType",
      "path",
      "device",
      "browser",
      "region",
      "ipAddress",
      "createdAt",
    ],
  },
  access: {
    read: ({ req: { user } }) => Boolean(user),
    create: () => false,
    update: () => false,
    delete: ({ req: { user } }) => Boolean(user),
  },
  fields: [
    {
      name: "eventType",
      label: "イベント種別",
      type: "select",
      required: true,
      index: true,
      options: [
        { label: "ページ閲覧（PV）", value: "pageview" },
        { label: "X シェア", value: "share_x" },
        { label: "Facebook シェア", value: "share_fb" },
        { label: "LINE シェア", value: "share_line" },
        { label: "URL コピー", value: "share_copy" },
      ],
    },
    {
      name: "path",
      label: "ページパス",
      type: "text",
      required: true,
      index: true,
    },
    {
      name: "articleType",
      label: "コンテンツ種別",
      type: "select",
      options: [
        { label: "お知らせ", value: "news" },
        { label: "制作実績", value: "works" },
        { label: "その他ページ", value: "page" },
      ],
    },
    {
      name: "articleId",
      label: "記事 ID",
      type: "text",
    },
    {
      name: "articleTitle",
      label: "ページ / 記事タイトル",
      type: "text",
    },
    {
      name: "ipAddress",
      label: "IPアドレス",
      type: "text",
      index: true,
    },
    {
      name: "region",
      label: "アクセス地域",
      type: "text",
    },
    {
      name: "device",
      label: "デバイス",
      type: "text",
    },
    {
      name: "browser",
      label: "ブラウザ",
      type: "text",
    },
    {
      name: "os",
      label: "OS",
      type: "text",
    },
    {
      name: "referrer",
      label: "流入元（リファラー）",
      type: "text",
    },
    {
      name: "userAgent",
      label: "ユーザーエージェント",
      type: "textarea",
    },
  ],
};
