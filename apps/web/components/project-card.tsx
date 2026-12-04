import type { CSSProperties } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { categoryMessage } from "@/lib/localized-content";
import { sitePath } from "@/lib/site-path";
import type { Project } from "@/lib/types";

type Props = {
  project: Project;
  eager?: boolean;
  delay?: number;
};

export function ProjectCard({ project, eager = false, delay = 0 }: Props) {
  const t = useTranslations();
  const cover = project.images[0];
  return (
    <Link
      href={`/work/${project.slug}`}
      className="project-card"
      style={{ "--delay": `${delay}ms` } as CSSProperties}
    >
      <div className={`project-image${cover?.thumbnailMode === "custom" ? " custom-thumbnail" : ""}`}>
        {cover && (
          <img
            src={sitePath(cover.thumb)}
            alt={cover.alt}
            width={cover.width}
            height={cover.height}
            loading={eager ? "eager" : "lazy"}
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
  );
}
