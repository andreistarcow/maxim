import type { MetadataRoute } from "next";
import { getPortfolio } from "@/lib/server";
import { pageAlternates } from "@/i18n/alternates";
export const dynamic = "force-dynamic";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const {projects} = await getPortfolio();
  const pages = [{path: "/"}, ...projects.map(project => ({path: `/work/${project.slug}`, lastModified: project.updatedAt}))];
  return pages.flatMap(({path, ...page}) => {
    const alternates = pageAlternates(path);
    return [alternates.languages.en, alternates.languages.ru].map(url => ({url, alternates, ...page}));
  });
}
