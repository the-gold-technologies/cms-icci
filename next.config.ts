import type { NextConfig } from "next";

// Pin the project root to the folder being built. The deploy builds in a staging folder
// (.deploy/build) inside the live app folder; without this, Next.js sees the parent's
// package-lock.json, uses the parent as root, and the build breaks once it is moved into place.
const projectRoot = process.cwd();

const nextConfig: NextConfig = {
  reactStrictMode: false,
  turbopack: { root: projectRoot },
  outputFileTracingRoot: projectRoot,
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "res.cloudinary.com" },
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "api.dicebear.com" },
      { protocol: "http", hostname: "localhost" },
    ],
  },
  experimental: {
    serverActions: {
      bodySizeLimit: "15mb",
    },
    // src/proxy.ts runs on /api/* too; without this, bodies over 10MB are cut off before
    // /api/upload sees them. Keep in step with nginx `client_max_body_size` (16m).
    proxyClientMaxBodySize: "16mb",
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
};

export default nextConfig;
