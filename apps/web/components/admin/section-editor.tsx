"use client";
import { useLocale, useTranslations } from "next-intl";
import { sitePath } from "@/lib/site-path";
import type { Project, Section } from "@/lib/types";
import type { SectionsChanged } from "./use-section-mutation";
import { useSectionEditor } from "./use-section-editor";

type Props = {
  section: Section | null;
  projects: Project[];
  onChange: SectionsChanged;
  onClose: () => void;
};

export function SectionEditor({ section, projects, onChange, onClose }: Props) {
  const t = useTranslations();
  const locale = useLocale();
  const editor = useSectionEditor(section, onChange, onClose);
  return (
    <form className="studio-section-editor" onSubmit={editor.save} aria-busy={editor.busy}>
      <button className="back-editor" type="button" disabled={editor.busy} onClick={editor.cancel}>
        {t("sectionBack")}
      </button>
      <div className="editor-heading">
        <h1>{section ? t("sectionEdit") : t("sectionNew")}</h1>
      </div>
      <div className="section-name-fields form-pair">
        <label>{t("sectionTitleEn")}
          <input name="title" value={editor.title} onChange={editor.changeTitle} maxLength={100}
            required pattern=".*\S.*" disabled={editor.busy} autoFocus />
        </label>
        <label>{t("sectionTitleRu")}
          <input name="titleRu" value={editor.titleRu} onChange={editor.changeTitleRu}
            maxLength={100} disabled={editor.busy} />
          <span className="input-hint">{t("sectionFallback")}</span>
        </label>
      </div>
      <fieldset className="section-project-picker" disabled={editor.busy} aria-describedby="section-project-hint">
        <legend>{t("sectionProjects")}</legend>
        <p id="section-project-hint" className="input-hint">
          {projects.length ? t("sectionProjectsHint") : t("sectionNoProjects")}
        </p>
        <div className="section-project-options">
          {projects.map((project) => (
            <label key={project.id} className="section-project-option">
              <input type="checkbox" checked={editor.projectIds.includes(project.id)}
                onChange={() => editor.toggleProject(project.id)} />
              {project.images[0] &&
                <img src={sitePath(project.images[0].thumb)} width="60" height="45" alt="" loading="lazy" />}
              <span className="section-project-name">
                {locale === "ru" && project.ru?.title ? project.ru.title : project.title}
              </span>
              <span className={`project-status ${project.published ? "published" : ""}`}>
                {project.published ? t("published") : t("draft")}
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      {editor.error && <p className="form-error" role="alert">{editor.error}</p>}
      <div className="editor-actions section-editor-actions">
        {section &&
          <button type="button" className="danger-button" onClick={editor.remove} disabled={editor.busy}>
            {t("sectionDelete")}
          </button>}
        <button type="button" className="quiet-button" disabled={editor.busy} onClick={editor.cancel}>{t("cancel")}</button>
        <button type="submit" className="primary-button" disabled={editor.busy}>{t("sectionSave")}</button>
      </div>
    </form>
  );
}
