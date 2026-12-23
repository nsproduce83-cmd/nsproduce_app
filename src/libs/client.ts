import { unstable_cache } from "next/cache";
import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import { getPayload } from "payload";
import config from "@payload-config";
import type { Category, Media, News, Work } from "@/payload-types";

export async function getPayloadClient() {
  return getPayload({ config });
}

/**
 * サーバー側で Supabase のログインユーザーを取得する。
 * セッション Cookie（sb-*）が存在しない未ログインユーザーは通信せず即座に null を返す。
 */
export async function getServerAuthUser() {
  const cookieStore = await cookies();
  const allCookies = cookieStore.getAll();
  const hasSupabaseCookie = allCookies.some((c) => c.name.startsWith("sb-"));
  if (!hasSupabaseCookie) {
    return null;
  }

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return allCookies;
        },
      },
    }
  );
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user?.email) {
    return null;
  }

  // 事前承認会員リストに登録されているユーザーのみ有効な会員として扱う
  const allowed = await isAllowedMemberEmail(user.email);
  if (!allowed) {
    return null;
  }

  return user;
}

type ListOptions = {
  limit?: number;
  sort?: string;
  page?: number;
  categoryId?: number;
};

const fetchWorksListCached = unstable_cache(
  async (limit: number, sort: string, page: number) => {
    const payload = await getPayloadClient();
    const res = await payload.find({
      collection: "works",
      where: {
        _status: { equals: "published" },
      },
      limit,
      sort,
      page,
      depth: 1,
    });
    return {
      contents: res.docs,
      totalCount: res.totalDocs,
      totalPages: res.totalPages,
      currentPage: res.page ?? page,
      hasPrevPage: res.hasPrevPage,
      hasNextPage: res.hasNextPage,
    };
  },
  ["payload-works-list"],
  {
    revalidate: 300,
    tags: ["works"],
  }
);

const fetchNewsListCached = unstable_cache(
  async (limit: number, sort: string, page: number, categoryId: number) => {
    const payload = await getPayloadClient();
    const res = await payload.find({
      collection: "news",
      where:
        categoryId > 0
          ? {
              and: [
                { _status: { equals: "published" } },
                { category: { equals: categoryId } },
              ],
            }
          : {
              _status: { equals: "published" },
            },
      limit,
      sort,
      page,
      depth: 1,
    });
    return {
      contents: res.docs,
      totalCount: res.totalDocs,
      totalPages: res.totalPages,
      currentPage: res.page ?? page,
      hasPrevPage: res.hasPrevPage,
      hasNextPage: res.hasNextPage,
    };
  },
  ["payload-news-list"],
  {
    revalidate: 300,
    tags: ["news"],
  }
);

const fetchCategoriesCached = unstable_cache(
  async (): Promise<Category[]> => {
    const payload = await getPayloadClient();
    const res = await payload.find({
      collection: "categories",
      limit: 100,
      sort: "id",
      depth: 0,
    });
    return res.docs;
  },
  ["payload-categories-list"],
  {
    revalidate: 300,
    tags: ["news"],
  }
);

const fetchWorkDetailCached = unstable_cache(
  async (idOrLegacyId: string): Promise<Work | null> => {
    const payload = await getPayloadClient();

    if (/^\d+$/.test(idOrLegacyId)) {
      try {
        const doc = await payload.findByID({
          collection: "works",
          id: Number(idOrLegacyId),
          depth: 1,
        });
        if (doc && doc._status === "published") return doc;
      } catch {
        // fallback to legacyId
      }
    }

    const byLegacy = await payload.find({
      collection: "works",
      where: {
        and: [
          { legacyId: { equals: idOrLegacyId } },
          { _status: { equals: "published" } },
        ],
      },
      limit: 1,
      depth: 1,
    });

    return byLegacy.docs[0] ?? null;
  },
  ["payload-work-detail"],
  {
    revalidate: 300,
    tags: ["works"],
  }
);

const fetchNewsDetailCached = unstable_cache(
  async (idOrLegacyId: string): Promise<News | null> => {
    const payload = await getPayloadClient();

    if (/^\d+$/.test(idOrLegacyId)) {
      try {
        const doc = await payload.findByID({
          collection: "news",
          id: Number(idOrLegacyId),
          depth: 1,
        });
        if (doc && doc._status === "published") return doc;
      } catch {
        // fallback to legacyId
      }
    }

    const byLegacy = await payload.find({
      collection: "news",
      where: {
        and: [
          { legacyId: { equals: idOrLegacyId } },
          { _status: { equals: "published" } },
        ],
      },
      limit: 1,
      depth: 1,
    });

    return byLegacy.docs[0] ?? null;
  },
  ["payload-news-detail"],
  {
    revalidate: 300,
    tags: ["news"],
  }
);

export async function getWorksList(options: ListOptions = {}) {
  return fetchWorksListCached(
    options.limit ?? 30,
    options.sort ?? "-publishedAt",
    Math.max(1, options.page ?? 1)
  );
}

export async function getNewsList(options: ListOptions = {}) {
  return fetchNewsListCached(
    options.limit ?? 30,
    options.sort ?? "-publishedAt",
    Math.max(1, options.page ?? 1),
    options.categoryId && options.categoryId > 0 ? options.categoryId : 0
  );
}

export async function getCategories(): Promise<Category[]> {
  return fetchCategoriesCached();
}

export async function getWorkDetail(idOrLegacyId: string): Promise<Work> {
  const doc = await fetchWorkDetailCached(idOrLegacyId);
  if (!doc) {
    throw new Error(`Work not found: ${idOrLegacyId}`);
  }
  return doc;
}

export async function getNewsDetail(idOrLegacyId: string): Promise<News> {
  const doc = await fetchNewsDetailCached(idOrLegacyId);
  if (!doc) {
    throw new Error(`News not found: ${idOrLegacyId}`);
  }
  return doc;
}

export async function isAllowedMemberEmail(email: string): Promise<boolean> {
  const normalizedEmail = email.trim().toLowerCase();
  if (!normalizedEmail) return false;

  const payload = await getPayloadClient();
  const res = await payload.find({
    collection: "allowed-members",
    where: {
      email: { equals: normalizedEmail },
    },
    limit: 1,
  });

  return res.totalDocs > 0;
}

export function getMediaObject(
  media: Work["image"]
): (Media & { url: string }) | null {
  if (media && typeof media === "object" && typeof media.url === "string") {
    return media as Media & { url: string };
  }
  return null;
}

export function getCategoryName(category: News["category"]): string {
  if (category && typeof category === "object") {
    return (category as Category).name || "NEWS";
  }
  return "NEWS";
}
