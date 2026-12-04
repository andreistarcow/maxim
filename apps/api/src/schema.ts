import { z } from "zod";
export const categories = [
  "3D & Art direction",
  "Brand identity",
  "Pixel art",
  "Editorial",
  "Digital design",
] as const;
export const sectionSchema = z.object({
  title: z.string().trim().min(1).max(100),
  titleRu: z.string().trim().max(100).default(""),
  projectIds: z.array(z.string().min(1).max(100)).refine(
    (ids) => new Set(ids).size === ids.length,
    "Each project can appear only once in a section.",
  ),
});
export type SectionInput = z.infer<typeof sectionSchema>;
export type Section = SectionInput & { id: string };
export const projectSchema = z
  .object({
    title: z.string().trim().min(1).max(100),
    slug: z
      .string()
      .trim()
      .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
      .max(120),
    category: z.enum(categories),
    year: z.string().regex(/^(19|20)[0-9]{2}$/),
    summary: z.string().trim().max(240),
    description: z.string().trim().max(12000),
    role: z.string().trim().max(160),
    tools: z.string().trim().max(240),
    ru: z.object({
      title: z.string().trim().max(100).optional(),
      summary: z.string().trim().max(240).optional(),
      description: z.string().trim().max(12000).optional(),
      role: z.string().trim().max(160).optional(),
      tools: z.string().trim().max(240).optional(),
    }).optional(),
    published: z.boolean(),
    demo: z.boolean().default(false),
    images: z
      .array(
        z.object({
          id: z.string().min(1).max(100),
          alt: z.string().trim().min(1).max(300),
          altRu: z.string().trim().max(300).optional(),
        }),
      )
      .max(30),
  })
  .superRefine((project, context) => {
    if (
      project.published &&
      (!project.images.length || !project.summary || !project.description)
    ) {
      context.addIssue({
        code: "custom",
        message: "Published projects need an image, summary, and description.",
      });
    }
  });
export const profileSchema = z.object({
  ru: z.object({
    name: z.string().trim().max(80).optional(),
    headline: z.string().trim().max(100).optional(),
    intro: z.string().trim().max(240).optional(),
    about: z.string().trim().max(2000).optional(),
    availability: z.string().trim().max(100).optional(),
  }).optional(),
  name: z.string().trim().min(1).max(80),
  headline: z.string().trim().min(1).max(100),
  intro: z.string().trim().min(1).max(240),
  about: z.string().trim().max(2000),
  email: z.union([z.literal(""), z.email()]),
  availability: z.string().trim().max(100),
  behance: z.union([
    z.literal(""),
    z.url().refine((value) => value.startsWith("https://")),
  ]),
  dribbble: z.union([
    z.literal(""),
    z.url().refine((value) => value.startsWith("https://")),
  ]),
});
export type ProjectInput = z.infer<typeof projectSchema>;
export type Profile = z.infer<typeof profileSchema>;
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
export type Project = Omit<ProjectInput, "images"> & {
  id: string;
  images: Media[];
  createdAt: string;
  updatedAt: string;
};
