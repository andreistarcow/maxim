import { sitePath } from "@/lib/site-path";
import type { MetadataRoute } from "next";
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin", "/ru/admin", "/api/admin", "/api/auth"].map(sitePath),
    },
    sitemap: `${process.env.APP_ORIGIN || "http://localhost:3000"}${sitePath("/sitemap.xml")}`,
  };
}
