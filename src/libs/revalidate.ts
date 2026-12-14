import { revalidateTag } from "next/cache";

export function safeRevalidateTags(tags: string[]) {
  for (const tag of tags) {
    try {
      revalidateTag(tag, { expire: 0 });
    } catch {
      // Next.js のリクエストコンテキスト外（CLI 実行時など）では無視
    }
  }
}
