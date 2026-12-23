import type { CollectionConfig } from "payload";

export const AllowedMembers: CollectionConfig = {
  slug: "allowed-members",
  labels: {
    singular: "事前承認会員",
    plural: "事前承認会員リスト",
  },
  admin: {
    group: "管理・設定",
    useAsTitle: "email",
  },
  access: {
    // 個人情報（メールアドレス一覧）のため、REST API からの未認証アクセスを遮断
    read: ({ req: { user } }) => Boolean(user),
  },
  fields: [
    {
      name: "email",
      label: "メールアドレス",
      type: "email",
      required: true,
      unique: true,
      index: true,
      hooks: {
        beforeValidate: [
          ({ value }) =>
            typeof value === "string" ? value.trim().toLowerCase() : value,
        ],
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
