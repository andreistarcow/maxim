export type Media = {
  id: string;
  url: string;
  thumb: string;
  width: number;
  height: number;
  alt: string;
  altRu?: string;
  thumbnailMode?: "auto" | "manual" | "custom";
  crop?: { x: number; y: number } | null;
};
export type Project = {
  ru?: Partial<Pick<Project, "title" | "summary" | "description" | "role" | "tools">>;
  id: string;
  title: string;
  slug: string;
  category: string;
  year: string;
  summary: string;
  description: string;
  role: string;
  tools: string;
  published: boolean;
  demo: boolean;
  images: Media[];
  createdAt: string;
  updatedAt: string;
};
export type Profile = {
  ru?: Partial<Pick<Profile, "name" | "headline" | "intro" | "about" | "availability">>;
  name: string;
  headline: string;
  intro: string;
  about: string;
  email: string;
  availability: string;
  behance: string;
  dribbble: string;
};
export type Section = {
  id: string;
  title: string;
  titleRu: string;
  projectIds: string[];
};
export type Portfolio = { projects: Project[]; profile: Profile; sections: Section[] };
export const categories = [
  "3D & Art direction",
  "Brand identity",
  "Pixel art",
  "Editorial",
  "Digital design",
];
