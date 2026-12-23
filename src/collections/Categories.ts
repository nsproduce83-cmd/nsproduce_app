import type { CollectionConfig } from "payload";
import { safeRevalidateTags } from "../libs/revalidate.ts";

export const Categories: CollectionConfig = {
  slug: "categories",
  labels: {
    singular: "カテゴリー",
    plural: "カテゴリー",
  },
  admin: {
    group: "メニュー",
    useAsTitle: "name",
  },
  access: {
    read: () => true,
  },
  hooks: {
    afterChange: [
      async () => {
        await safeRevalidateTags(["news"]);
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
      name: "name",
      label: "カテゴリー名",
      type: "text",
      required: true,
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
