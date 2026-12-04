import createNextIntlPlugin from "next-intl/plugin";
import type { NextConfig } from "next";
import { existsSync } from "node:fs";
import { loadEnvFile } from "node:process";
import { resolve } from "node:path";
const envPath = resolve(process.cwd(), "../../.env");
if (existsSync(envPath)) loadEnvFile(envPath);
const config: NextConfig = {
  basePath: process.env.NEXT_PUBLIC_BASE_PATH || "",
  async rewrites() {
    return [
      {
        source: `${process.env.NEXT_PUBLIC_BASE_PATH || ""}/api/:path*`,
        basePath: false,
        destination: `${process.env.API_URL || "http://127.0.0.1:4000"}/api/:path*`,
      },
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
        ],
      },
    ];
  },
  experimental: { proxyClientMaxBodySize: "25mb" },
  poweredByHeader: false,
};
export default createNextIntlPlugin()(config);
