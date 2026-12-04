"use client";
import { useState, type ChangeEvent, type FormEvent } from "react";
import { useLocale, useTranslations } from "next-intl";
import { api } from "@/lib/api";
import { localizedSectionTitle } from "@/lib/localized-content";
import type { Section } from "@/lib/types";
import { useSectionMutation, type SectionsChanged } from "./use-section-mutation";

export function useSectionEditor(section: Section | null, onChange: SectionsChanged, onClose: () => void) {
  const locale = useLocale();
  const t = useTranslations();
  const { busy, error, run } = useSectionMutation();
  const [title, setTitle] = useState(section?.title || "");
  const [titleRu, setTitleRu] = useState(section?.titleRu || "");
  const [projectIds, setProjectIds] = useState<string[]>(section?.projectIds || []);

  function toggleProject(id: string) {
    setProjectIds((current) => current.includes(id)
      ? current.filter((projectId) => projectId !== id)
      : [...current, id]);
  }

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    return run(async () => {
      const saved = await api<Section>(section ? `admin/sections/${section.id}` : "admin/sections", {
        method: section ? "PUT" : "POST",
        body: JSON.stringify({ title, titleRu, projectIds }),
      });
      onChange((current) => section
        ? current.map((item) => item.id === saved.id ? saved : item)
        : [...current, saved], t("sectionSaved"));
      onClose();
    });
  }

  function remove() {
    if (!section) return;
    const name = localizedSectionTitle(section, locale);
    if (!window.confirm(t("sectionConfirmDelete", { title: name }))) return;
    return run(async () => {
      await api(`admin/sections/${section.id}`, { method: "DELETE" });
      onChange((current) => current.filter((item) => item.id !== section.id), t("sectionDeleted"));
      onClose();
    });
  }

  function cancel() {
    const dirty = title !== (section?.title || "") || titleRu !== (section?.titleRu || "") ||
      projectIds.join(",") !== (section?.projectIds || []).join(",");
    if (!dirty || window.confirm(t("sectionConfirmDiscard"))) onClose();
  }

  return {
    title, titleRu, projectIds, busy, error, save, remove, cancel, toggleProject,
    changeTitle: (event: ChangeEvent<HTMLInputElement>) => setTitle(event.target.value),
    changeTitleRu: (event: ChangeEvent<HTMLInputElement>) => setTitleRu(event.target.value),
  };
}
