"use client";
import { sitePath } from "@/lib/site-path";
import Link from "next/link";
import type { Project } from "@/lib/types";
import { useGallery } from "./use-gallery";
export function WorkGrid({ projects }: { projects: Project[] }) {
  const gallery = useGallery(projects);
  return (
    <section id="work" className="work-section" aria-labelledby="work-heading">
      <div className="work-heading">
        <h2 id="work-heading">Selected work</h2>
        <span className="work-caption">
          {projects.length} projects. Different ways of seeing.
        </span>
      </div>
      <div className="gallery-toolbar">
        <div className="filters" aria-label="Filter projects">
          {gallery.filters.map((filter) => (
            <button
              key={filter}
              aria-pressed={gallery.category === filter}
              onClick={() => gallery.selectCategory(filter)}
            >
              {filter}
            </button>
          ))}
        </div>
        <button
          className="density-button"
          onClick={gallery.toggleDensity}
          aria-label={
            gallery.compact ? "Show larger artwork" : "Show compact grid"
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
        {gallery.visible.length} projects shown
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
              <span className="project-open" aria-hidden="true">
                View project ↗
              </span>
              {project.demo && <span className="demo-label">Demo project</span>}
            </div>
            <div className="project-caption">
              <div>
                <h3>{project.title}</h3>
                <p>{project.category}</p>
              </div>
              <span className="project-year">{project.year}</span>
            </div>
          </Link>
        ))}
      </div>
      {!projects.length && (
        <div className="empty-work">
          <h3>New work is on its way.</h3>
          <p>A fresh collection is being put together. Come back soon.</p>
        </div>
      )}
    </section>
  );
}
