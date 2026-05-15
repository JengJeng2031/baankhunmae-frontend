import type { NextConfig } from "next";

/** Nest base URL for rewrites (server-side at build/runtime). Not exposed to the browser. */
const backendBase = (
  process.env.BACKEND_URL?.trim() ||
  process.env.NEXT_PUBLIC_BACKEND_URL?.trim() ||
  ""
).replace(/\/+$/, "");

if (process.env.VERCEL === "1" && !backendBase) {
  throw new Error(
    "[baankhunmae] Vercel build: set BACKEND_URL (or NEXT_PUBLIC_BACKEND_URL) to your Nest HTTPS URL " +
      "(Project → Settings → Environment Variables). Enable it for Production **and** Preview if you use previews, then redeploy.",
  );
}

const nextConfig: NextConfig = {
  transpilePackages: ["html2pdf.js"],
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
