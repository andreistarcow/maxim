import { sitePath } from "@/lib/site-path";
import type { MetadataRoute } from "next";
import { getPortfolio } from "@/lib/server";
export const dynamic = "force-dynamic";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { projects } = await getPortfolio();
  const base = (process.env.APP_ORIGIN || "http://localhost:3000") + sitePath("");
  return [
    { url: base },
    ...projects.map((project) => ({
      url: `${base}/work/${project.slug}`,
      lastModified: project.updatedAt,
    })),
  ];
}
