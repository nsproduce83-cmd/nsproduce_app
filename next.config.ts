// next.config.ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    agentFeedback: true,
  },
  turbopack: {
    root: __dirname,
  },
  reactStrictMode: false,
  reactCompiler: true,
  sassOptions: {
    prependData: `
      @use "@/styles/variables" as *;
      @use "@/styles/mixins" as *;
      @use "@/styles/functions" as *;
    `,
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.microcms-assets.io",
      },
    ],
  },
};

export default nextConfig;
