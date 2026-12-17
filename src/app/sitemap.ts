import type { MetadataRoute } from "next";
import { getNewsList } from "@/libs/client";

export const revalidate = 300;

const SITE_URL = "https://www.nsproduce.com";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticPages: MetadataRoute.Sitemap = [
    {
      url: SITE_URL,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 1.0,
    },
    {
      url: `${SITE_URL}/about`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${SITE_URL}/news`,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/estimate`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${SITE_URL}/contact`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${SITE_URL}/privacy`,
      lastModified: new Date(),
      changeFrequency: "yearly",
      priority: 0.3,
    },
  ];

  let newsPages: MetadataRoute.Sitemap = [];
  try {
    const { contents } = await getNewsList({
      limit: 1000,
      sort: "-publishedAt",
    });

    newsPages = contents
      .filter((item) => !item.membersOnly)
      .map((item) => ({
        url: `${SITE_URL}/news/${item.id}`,
        lastModified: new Date(
          item.updatedAt || item.publishedAt || item.createdAt
        ),
        changeFrequency: "monthly" as const,
        priority: 0.7,
      }));
  } catch (err) {
    console.error("Sitemap news fetch error:", err);
  }

  return [...staticPages, ...newsPages];
}
