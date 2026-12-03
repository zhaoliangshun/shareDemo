import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // 允许通过局域网地址访问 dev server（含 HMR WebSocket）
  allowedDevOrigins: ["192.168.0.100"],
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
