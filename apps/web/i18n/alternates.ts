import { sitePath } from "@/lib/site-path";

export function pageAlternates(path: string) {
  const origin = process.env.APP_ORIGIN || "http://localhost:3000";
  const suffix = path === "/" ? "" : path;
  const en = origin + (sitePath(suffix) || "/");
  const ru = origin + sitePath("/ru" + suffix);
  return {languages: {en, ru, "x-default": en}};
}
