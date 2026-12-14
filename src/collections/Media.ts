import type { CollectionConfig } from "payload";
import { safeRevalidateTags } from "../libs/revalidate.ts";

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
  hooks: {
    afterChange: [
      () => {
        safeRevalidateTags(["works", "news"]);
      },
    ],
    afterDelete: [
      () => {
        safeRevalidateTags(["works", "news"]);
      },
    ],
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
