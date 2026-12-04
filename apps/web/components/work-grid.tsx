"use client";
import { categoryMessage } from "@/lib/localized-content";
import { useTranslations } from "next-intl";
import { ProjectCard } from "./project-card";
import type { Project } from "@/lib/types";
import { useGallery } from "./use-gallery";
export function WorkGrid({ projects, sections }: { projects: Project[]; sections: { id: string; title: string }[] }) {
  const t = useTranslations();
  const gallery = useGallery(projects);
  return (
    <section id="work" className="work-section" aria-labelledby="work-heading">
      <div className="work-heading">
        <h2 id="work-heading">{t("selectedWork")}</h2>
        <div className="work-navigation">
          <span className="work-caption">{t("projectCount", {count: projects.length})}</span>
          {sections.length > 0 && (
            <label className="section-jump">
              <span>{t("jumpToSection")} <span aria-hidden="true">↓</span></span>
              <select aria-label={t("jumpToSection")} value="" onChange={gallery.jumpToSection}>
                <option value="" disabled>{t("jumpToSection")}</option>
                {sections.map(section => (
                  <option key={section.id} value={section.id}>{section.title}</option>
                ))}
              </select>
            </label>
          )}
        </div>
      </div>
      <div className="gallery-toolbar">
        <div className="filters" aria-label={t("filterProjects")}>
          {gallery.filters.map((filter) => (
            <button
              key={filter}
              aria-pressed={gallery.category === filter}
              onClick={() => gallery.selectCategory(filter)}
            >
              {t(categoryMessage(filter))}
            </button>
          ))}
        </div>
        <button
          className="density-button"
          onClick={gallery.toggleDensity}
          aria-label={
            gallery.compact ? t("largerArtwork") : t("compactGrid")
          }
          aria-pressed={gallery.compact}
        >
          <span
            className={gallery.compact ? "grid-icon small-grid" : "grid-icon"}
            aria-hidden="true"
          >
            <i />
            <i />
            <i />
            <i />
          </span>
        </button>
      </div>
      <p className="sr-only" aria-live="polite">
        {t("projectsShown", {count: gallery.visible.length})}
      </p>
      <div className={`project-grid ${gallery.compact ? "compact" : ""}`}>
        {gallery.visible.map((project, index) => (
          <ProjectCard
            key={project.id}
            project={project}
            eager={index < 2}
            delay={Math.min(index, 5) * 70}
          />
        ))}
      </div>
      {!projects.length && (
        <div className="empty-work">
          <h3>{t("emptyWork")}</h3>
          <p>{t("emptyWorkDescription")}</p>
        </div>
      )}
    </section>
  );
}
