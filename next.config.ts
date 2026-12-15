// next.config.ts
import type { NextConfig } from "next";
import { withPayload } from "@payloadcms/next/withPayload";

const nextConfig: NextConfig = {
  experimental: {
    agentFeedback: true,
  },
  turbopack: {
    root: __dirname,
  },
  reactStrictMode: false,
  reactCompiler: true,
  serverExternalPackages: ["web-push"],
  images: {
    qualities: [40, 50, 55, 60, 75],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**.supabase.co",
      },
    ],
  },
};

export default withPayload(nextConfig);
