import { getPayload } from "payload";
import config from "@payload-config";
import type { Category, Media, News, Work } from "@/payload-types";

export async function getPayloadClient() {
  return getPayload({ config });
}

type ListOptions = {
  limit?: number;
  sort?: string;
};

export async function getWorksList(options: ListOptions = {}) {
  const payload = await getPayloadClient();
  const res = await payload.find({
    collection: "works",
    limit: options.limit ?? 30,
    sort: options.sort ?? "-publishedAt",
    depth: 1,
  });

  return {
    contents: res.docs,
    totalCount: res.totalDocs,
  };
}

export async function getNewsList(options: ListOptions = {}) {
  const payload = await getPayloadClient();
  const res = await payload.find({
    collection: "news",
    limit: options.limit ?? 30,
    sort: options.sort ?? "-publishedAt",
    depth: 1,
  });

  return {
    contents: res.docs,
    totalCount: res.totalDocs,
  };
}

export async function getWorkDetail(idOrLegacyId: string): Promise<Work> {
  const payload = await getPayloadClient();

  if (/^\d+$/.test(idOrLegacyId)) {
    const doc = await payload.findByID({
      collection: "works",
      id: Number(idOrLegacyId),
      depth: 1,
    });
    if (doc) return doc;
  }

  const byLegacy = await payload.find({
    collection: "works",
    where: {
      legacyId: { equals: idOrLegacyId },
    },
    limit: 1,
    depth: 1,
  });

  if (byLegacy.docs[0]) {
    return byLegacy.docs[0];
  }

  throw new Error(`Work not found: ${idOrLegacyId}`);
}

export async function getNewsDetail(idOrLegacyId: string): Promise<News> {
  const payload = await getPayloadClient();

  if (/^\d+$/.test(idOrLegacyId)) {
    const doc = await payload.findByID({
      collection: "news",
      id: Number(idOrLegacyId),
      depth: 1,
    });
    if (doc) return doc;
  }

  const byLegacy = await payload.find({
    collection: "news",
    where: {
      legacyId: { equals: idOrLegacyId },
    },
    limit: 1,
    depth: 1,
  });

  if (byLegacy.docs[0]) {
    return byLegacy.docs[0];
  }

  throw new Error(`News not found: ${idOrLegacyId}`);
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
