import "server-only";
import type { Portfolio, Project } from "./types";
const api = process.env.API_URL || "http://127.0.0.1:4000";
export async function getPortfolio(): Promise<Portfolio> {
  const response = await fetch(`${api}/api/portfolio`, { cache: "no-store" });
  if (!response.ok) throw new Error("The portfolio could not be loaded.");
  return response.json();
}
export async function getProject(slug: string): Promise<Project | null> {
  const response = await fetch(
    `${api}/api/projects/${encodeURIComponent(slug)}`,
    { cache: "no-store" },
  );
  if (response.status === 404) return null;
  if (!response.ok) throw new Error("The project could not be loaded.");
  return response.json();
}
