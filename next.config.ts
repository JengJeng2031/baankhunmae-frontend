import type { NextConfig } from "next";

/** Nest base URL for rewrites (server-side at build/runtime). Not exposed to the browser. */
const backendBase = (
  process.env.BACKEND_URL?.trim() ||
  process.env.NEXT_PUBLIC_BACKEND_URL?.trim() ||
  ""
).replace(/\/+$/, "");

const nextConfig: NextConfig = {
  async rewrites() {
    if (!backendBase) return [];
    return [
      {
        source: "/api-backend/:path*",
        destination: `${backendBase}/:path*`,
      },
    ];
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "picsum.photos",
        pathname: "/**",
      },
    ],
  },
};

export default nextConfig;
