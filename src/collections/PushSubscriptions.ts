import type { CollectionConfig } from "payload";

export const PushSubscriptions: CollectionConfig = {
  slug: "push-subscriptions",
  labels: {
    singular: "プッシュ通知購読",
    plural: "プッシュ通知購読リスト",
  },
  admin: {
    group: "管理・設定",
    useAsTitle: "endpoint",
    defaultColumns: ["device", "os", "browser", "userEmail", "createdAt"],
  },
  access: {
    // 購読エンドポイント保護のため REST API は管理者のみ
    read: ({ req: { user } }) => Boolean(user),
  },
  fields: [
    {
      name: "endpoint",
      label: "エンドポイント URL",
      type: "text",
      required: true,
      unique: true,
      index: true,
    },
    {
      name: "p256dh",
      label: "p256dh キー",
      type: "text",
      required: true,
    },
    {
      name: "auth",
      label: "auth キー",
      type: "text",
      required: true,
    },
    {
      name: "userEmail",
      label: "会員メールアドレス（任意）",
      type: "text",
    },
    {
      name: "device",
      label: "デバイス",
      type: "text",
    },
    {
      name: "os",
      label: "OS",
      type: "text",
    },
    {
      name: "browser",
      label: "ブラウザ",
      type: "text",
    },
  ],
};
