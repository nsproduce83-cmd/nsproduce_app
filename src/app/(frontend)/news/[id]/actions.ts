"use server";

import { getPayloadClient, getServerAuthUser } from "@/libs/client";
import { safeRevalidateTags } from "@/libs/revalidate";

export async function toggleNewsLikeAction(
  newsId: number,
  action: "like" | "unlike"
): Promise<{ success: boolean; likes?: number }> {
  if (
    !Number.isInteger(newsId) ||
    newsId <= 0 ||
    (action !== "like" && action !== "unlike")
  ) {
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
          ) => Promise<{
            rows: { likes?: string | number; members_only?: boolean }[];
          }>;
        };
      }
    ).pool;

    if (!pool) {
      return { success: false };
    }

    // 公開済み記事の存在・会員限定フラグを確認
    const check = await pool.query(
      `SELECT members_only FROM public.news WHERE id = $1 AND _status = 'published'`,
      [newsId]
    );
    const target = check.rows[0];
    if (!target) {
      return { success: false };
    }

    if (target.members_only) {
      const user = await getServerAuthUser();
      if (!user) {
        return { success: false };
      }
    }

    const { rows } = await pool.query(
      `UPDATE public.news
       SET likes = GREATEST(0, COALESCE(likes, 0) + $1)
       WHERE id = $2 AND _status = 'published'
       RETURNING likes`,
      [delta, newsId]
    );

    if (!rows[0]) {
      return { success: false };
    }

    const updatedLikes = Math.max(0, Number(rows[0].likes) || 0);

    // Payload のバージョンテーブル（_news_v）の最新行にも同期し、管理画面からの再保存時にいいね数が消えないようにする
    await pool
      .query(
        `UPDATE public._news_v
         SET version_likes = $1
         WHERE id = (
           SELECT id FROM public._news_v
           WHERE parent_id = $2
           ORDER BY updated_at DESC, id DESC
           LIMIT 1
         )`,
        [updatedLikes, newsId]
      )
      .catch((err) => {
        console.warn("News version likes sync skipped:", err);
      });

    await safeRevalidateTags(["news"]);

    return { success: true, likes: updatedLikes };
  } catch (err) {
    console.error("News like toggle error:", err);
    return { success: false };
  }
}
