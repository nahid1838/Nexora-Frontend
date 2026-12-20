import type { NextConfig } from "next";
import { readApiOrigin } from "./src/lib/env/api-origin";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [{ protocol: "https", hostname: "i.ibb.co", port: "", pathname: "/**", search: "" }],
  },
  async rewrites() {
    return [{ source: "/api/:path*", destination: `${readApiOrigin()}/api/:path*` }];
  },
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
