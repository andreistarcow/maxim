import type { Profile, Project, Section } from "./types";

export function localizedSectionTitle(section: Section, locale: string): string {
  return locale === "ru" && section.titleRu ? section.titleRu : section.title;
}

export function localizedProfile(profile: Profile, locale: string): Profile {
  if (locale !== "ru" || !profile.ru) return profile;
  const {name, headline, intro, about, availability} = profile.ru;
  return {...profile, name: name || profile.name, headline: headline || profile.headline,
    intro: intro || profile.intro, about: about || profile.about, availability: availability || profile.availability};
}

export function localizedProject(project: Project, locale: string): Project {
  if (locale !== "ru") return project;
  const {title, summary, description, role, tools} = project.ru ?? {};
  return {...project, title: title || project.title, summary: summary || project.summary,
    description: description || project.description, role: role || project.role, tools: tools || project.tools,
    images: project.images.map(image => ({...image, alt: image.altRu || image.alt}))};
}

export function categoryMessage(category: string) {
  switch (category) {
    case "3D & Art direction": return "threeD";
    case "Brand identity": return "brandIdentity";
    case "Pixel art": return "pixelArt";
    case "Editorial": return "editorial";
    case "Digital design": return "digitalDesign";
    default: return "allWork";
  }
}
