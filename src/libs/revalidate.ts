export async function safeRevalidateTags(tags: string[]) {
  try {
    const { revalidateTag } = await import("next/cache");
    for (const tag of tags) {
      revalidateTag(tag, { expire: 0 });
    }
  } catch {
    // Next.js のリクエストコンテキスト外（CLI 実行時など）では無視
  }
}
