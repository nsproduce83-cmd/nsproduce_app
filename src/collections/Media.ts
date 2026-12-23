import crypto from "crypto";
import type { CollectionConfig } from "payload";
import { safeRevalidateTags } from "../libs/revalidate.ts";

function sanitizeUploadFilename(originalName: string): string {
  const lastDot = originalName.lastIndexOf(".");
  const rawBase = lastDot > 0 ? originalName.slice(0, lastDot) : originalName;
  const rawExt = lastDot > 0 ? originalName.slice(lastDot).toLowerCase() : "";
  const safeExt = /^\.[a-z0-9]{1,10}$/.test(rawExt) ? rawExt : "";

  // すでに安全な半角英数字・ハイフン・アンダースコアのみならそのまま維持
  if (/^[a-zA-Z0-9_-]+$/.test(rawBase)) {
    return `${rawBase}${safeExt}`;
  }

  const now = new Date();
  const ymd = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}${String(now.getDate()).padStart(2, "0")}`;
  const rand = crypto.randomBytes(4).toString("hex");

  // 日本語などの非ASCII文字を含む場合は日付＋ランダム英数字へ自動変換（S3 / Supabase Storage の InvalidKey 回避）
  if (/[^\x20-\x7E]/.test(rawBase)) {
    return `img-${ymd}-${rand}${safeExt}`;
  }

  // ASCII だが空白や記号を含む場合はハイフン区切りに正規化
  const cleaned = rawBase
    .replace(/[^a-zA-Z0-9_-]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");

  return cleaned ? `${cleaned}${safeExt}` : `img-${ymd}-${rand}${safeExt}`;
}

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
    beforeOperation: [
      ({ args, operation, req }) => {
        if (
          (operation === "create" || operation === "update") &&
          req.file?.name
        ) {
          req.file.name = sanitizeUploadFilename(req.file.name);
        }
        return args;
      },
    ],
    afterChange: [
      async () => {
        await safeRevalidateTags(["works", "news"]);
      },
    ],
    afterDelete: [
      async () => {
        await safeRevalidateTags(["works", "news"]);
      },
    ],
  },
  upload: {
    staticDir: "media",
    mimeTypes: [
      "image/jpeg",
      "image/png",
      "image/webp",
      "image/gif",
      "image/avif",
    ],
  },
  fields: [
    {
      name: "alt",
      label: "代替テキスト（alt）",
      type: "text",
    },
  ],
};
