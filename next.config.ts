import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  partialPrefetching: true,
  reactCompiler: true,
  sassOptions: {
    prependData: `
      @use "@/styles/variables" as *;
      @use "@/styles/mixins" as *;
      @use "@/styles/functions" as *;
    `,
  },
};

export default nextConfig;
