import { createClient, type MicroCMSQueries } from "microcms-js-sdk";
import type { Work, News } from "@/types/microcms";

if (!process.env.MICROCMS_SERVICE_DOMAIN) {
  throw new Error("MICROCMS_SERVICE_DOMAIN is required");
}

if (!process.env.MICROCMS_API_KEY) {
  throw new Error("MICROCMS_API_KEY is required");
}

export const client = createClient({
  serviceDomain: process.env.MICROCMS_SERVICE_DOMAIN,
  apiKey: process.env.MICROCMS_API_KEY,
});

export async function getWorksList(queries?: MicroCMSQueries) {
  //"use cache";
  return await client.getList<Work>({
    endpoint: "works",
    queries,
  });
}

export async function getNewsList(queries?: MicroCMSQueries) {
  return await client.getList<News>({
    endpoint: "news",
    queries,
  });
}

export async function getWorkDetail(contentId: string, queries?: MicroCMSQueries) {
  return await client.getListDetail<Work>({
    endpoint: "works",
    contentId,
    queries,
  });
}

export async function getNewsDetail(
  contentId: string,
  queries?: MicroCMSQueries
) {
  return await client.getListDetail<News>({
    endpoint: "news",
    contentId,
    queries,
  });
}