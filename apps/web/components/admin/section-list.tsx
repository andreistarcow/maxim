"use client";
import { useLocale, useTranslations } from "next-intl";
import { localizedSectionTitle } from "@/lib/localized-content";
import type { Section } from "@/lib/types";
import type { SectionsChanged } from "./use-section-mutation";
import { useSectionList } from "./use-section-list";

type Props = {
  sections: Section[];
  onEdit: (section: Section | "new") => void;
  onChange: SectionsChanged;
};

function Arrow({ direction }: { direction: "up" | "down" }) {
  return (
    <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 19V5m-6 6 6-6 6 6" transform={direction === "down" ? "rotate(180 12 12)" : undefined} />
    </svg>
  );
}

export function SectionList({ sections, onEdit, onChange }: Props) {
  const t = useTranslations();
  const locale = useLocale();
  const list = useSectionList(onChange);
  return (
    <>
      <div className="editor-heading">
        <div>
          <h1>{t("sections")}</h1>
          <p>{t("sectionsIntro")}</p>
        </div>
        <button className="primary-button" disabled={list.busy} onClick={() => onEdit("new")}>
          {t("sectionAdd")}
        </button>
      </div>
      {list.error && <p className="form-error" role="alert">{list.error}</p>}
      {sections.length ? (
        <ol className="studio-section-list" aria-label={t("sections")} aria-busy={list.busy}>
          {sections.map((section, index) => {
            const title = localizedSectionTitle(section, locale);
            return (
              <li key={section.id} className="studio-section-row">
                <button className="section-edit-action" disabled={list.busy}
                  aria-label={t("sectionEditNamed", { title })} onClick={() => onEdit(section)}>
                  <span className="admin-project-title">
                    <strong>{title}</strong>
                    <span>{t("projectCount", { count: section.projectIds.length })}</span>
                  </span>
                  <span className="section-edit-label" aria-hidden="true">{t("edit")}</span>
                </button>
                <div className="section-order">
                  <button disabled={list.busy || index === 0} onClick={() => list.move(section.id, "up")}
                    aria-label={t("sectionMoveUp", { title })} title={t("sectionMoveUp", { title })}>
                    <Arrow direction="up" />
                  </button>
                  <button disabled={list.busy || index === sections.length - 1} onClick={() => list.move(section.id, "down")}
                    aria-label={t("sectionMoveDown", { title })} title={t("sectionMoveDown", { title })}>
                    <Arrow direction="down" />
                  </button>
                </div>
              </li>
            );
          })}
        </ol>
      ) : <p className="admin-empty">{t("sectionsEmpty")}</p>}
    </>
  );
}
