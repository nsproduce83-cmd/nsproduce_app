import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/ns-console-4383",
          "/api/",
          "/cron/",
          "/track",
          "/mypage",
          "/login",
          "/reset-password",
          "/update-password",
          "/works",
        ],
      },
    ],
    sitemap: "https://www.nsproduce.com/sitemap.xml",
    host: "https://www.nsproduce.com",
  };
}
