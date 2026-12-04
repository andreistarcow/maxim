"use client";
import { categoryMessage } from "@/lib/localized-content";
import { useTranslations } from "next-intl";
import { sitePath } from "@/lib/site-path";
import { Link } from "@/i18n/navigation";
import type { Project } from "@/lib/types";
import { useGallery } from "./use-gallery";
export function WorkGrid({ projects }: { projects: Project[] }) {
  const t = useTranslations();
  const gallery = useGallery(projects);
  return (
    <section id="work" className="work-section" aria-labelledby="work-heading">
      <div className="work-heading">
        <h2 id="work-heading">{t("selectedWork")}</h2>
        <span className="work-caption">
          {t("projectCount", {count: projects.length})}
        </span>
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
          <Link
            className="project-card"
            key={project.id}
            href={`/work/${project.slug}`}
            style={
              {
                "--delay": `${Math.min(index, 5) * 70}ms`,
              } as React.CSSProperties
            }
          >
            <div
              className={`project-image ${project.images[0]?.thumbnailMode === "custom" ? "custom-thumbnail" : ""}`}
            >
              {project.images[0] && (
                <img
                  src={sitePath(project.images[0].thumb)}
                  alt={project.images[0].alt}
                  width={project.images[0].width}
                  height={project.images[0].height}
                  loading={index < 2 ? "eager" : "lazy"}
                  decoding="async"
                />
              )}
              <span className="project-open" aria-hidden="true">{t("viewProject")}</span>
              {project.demo && <span className="demo-label">{t("demoProject")}</span>}
            </div>
            <div className="project-caption">
              <div>
                <h3>{project.title}</h3>
                <p>{t(categoryMessage(project.category))}</p>
              </div>
              <span className="project-year">{project.year}</span>
            </div>
          </Link>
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
