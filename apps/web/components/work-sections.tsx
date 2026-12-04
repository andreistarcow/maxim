import { useLocale, useTranslations } from "next-intl";
import { localizedSectionTitle } from "@/lib/localized-content";
import type { Project, Section } from "@/lib/types";
import { ProjectCard } from "./project-card";

export function WorkSections({ sections, projects }: { sections: Section[]; projects: Project[] }) {
  const t = useTranslations();
  const locale = useLocale();
  const byId = new Map(projects.map(project => [project.id, project]));
  if (!sections.length) return null;

  return (
    <div className="work-sections">
      {sections.map(section => {
        const works = section.projectIds.map(id => byId.get(id)).filter(project => project !== undefined);
        const heading = `section-${section.id}-heading`;
        return (
          <section key={section.id} id={`section-${section.id}`} aria-labelledby={heading} className="work-collection">
            <header className="collection-heading">
              <h2 id={heading} tabIndex={-1}>{localizedSectionTitle(section, locale)}</h2>
              <p>{works.length ? t("projectCount", { count: works.length }) : t("collectionEmpty")}</p>
            </header>
            {works.length > 0 && (
              <div className="collection-grid">
                {works.map(project => <ProjectCard key={project.id} project={project} />)}
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
}
