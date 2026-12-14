import type { CollectionConfig } from "payload";

export const Media: CollectionConfig = {
  slug: "media",
  labels: {
    singular: "メディア",
    plural: "メディア",
  },
  admin: {
    group: "メニュー",
  },
  access: {
    read: () => true,
  },
  upload: {
    staticDir: "media",
    mimeTypes: ["image/*"],
  },
  fields: [
    {
      name: "alt",
      label: "代替テキスト（alt）",
      type: "text",
    },
  ],
};
