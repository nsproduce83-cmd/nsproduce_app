"use server";

import { getPayloadClient } from "@/libs/client";
import { safeRevalidateTags } from "@/libs/revalidate";

export async function toggleNewsLikeAction(
  newsId: number,
  action: "like" | "unlike"
): Promise<{ success: boolean; likes?: number }> {
  if (!Number.isInteger(newsId) || newsId <= 0) {
    return { success: false };
  }

  const delta = action === "like" ? 1 : -1;

  try {
    const payload = await getPayloadClient();
    const pool = (
      payload.db as {
        pool?: {
          query: (
            sql: string,
            values?: unknown[]
          ) => Promise<{ rows: { likes: string | number }[] }>;
        };
      }
    ).pool;

    if (!pool) {
      return { success: false };
    }

    const { rows } = await pool.query(
      `UPDATE public.news
       SET likes = GREATEST(0, COALESCE(likes, 0) + $1)
       WHERE id = $2
       RETURNING likes`,
      [delta, newsId]
    );

    if (!rows[0]) {
      return { success: false };
    }

    const updatedLikes = Math.max(0, Number(rows[0].likes) || 0);
    await safeRevalidateTags(["news"]);

    return { success: true, likes: updatedLikes };
  } catch (err) {
    console.error("News like toggle error:", err);
    return { success: false };
  }
}
