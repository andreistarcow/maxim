"use client";
import { useTranslations } from "next-intl";
import { useAdminError } from "./use-admin-error";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { api, ApiError } from "@/lib/api";
import type { Portfolio, Profile, Project, Section } from "@/lib/types";
type StudioView = "work" | "sections" | "profile";
export function useAdmin() {
  const t = useTranslations();
  const messageOf = useAdminError();
  const [data, setData] = useState<Portfolio | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [view, setView] = useState<StudioView>("work");
  const [editing, setEditing] = useState<Project | "new" | null>(null);
  const [editingSection, setEditingSection] = useState<Section | "new" | null>(null);
  const [notice, setNotice] = useState("");
  const reload = useCallback(async () => {
    try {
      setData(await api<Portfolio>("admin"));
      setError("");
    } catch (error) {
      if (!(error instanceof ApiError && error.status === 401))
        setError(messageOf(error));
      setData(null);
    } finally {
      setLoading(false);
    }
  }, [messageOf]);
  useEffect(() => {
    void reload();
  }, [reload]);
  const login = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy(true);
    setError("");
    try {
      await api("auth/login", {
        method: "POST",
        body: JSON.stringify({
          username: form.get("username"),
          password: form.get("password"),
        }),
      });
      await reload();
    } catch (error) {
      setError(messageOf(error));
    } finally {
      setBusy(false);
    }
  };
  const logout = async () => {
    setBusy(true);
    try {
      await api("auth/logout", { method: "POST" });
      setData(null);
      setEditing(null);
      setEditingSection(null);
    } catch (error) {
      setError(messageOf(error));
    } finally {
      setBusy(false);
    }
  };
  const saved = (project: Project) => {
    setData((previous) =>
      previous
        ? {
            ...previous,
            projects: [
              project,
              ...previous.projects.filter((item) => item.id !== project.id),
            ].sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
          }
        : previous,
    );
    setEditing(null);
    setNotice(
      project.published
        ? t("projectPublished")
        : t("draftSaved"),
    );
  };
  const removed = (id: string) => {
    setData((previous) =>
      previous
        ? {
            ...previous,
            projects: previous.projects.filter((project) => project.id !== id),
            sections: previous.sections.map((section) => ({
              ...section,
              projectIds: section.projectIds.filter((projectId) => projectId !== id),
            })),
          }
        : previous,
    );
    setEditing(null);
    setNotice(t("projectDeleted"));
  };
  const profileSaved = (profile: Profile) => {
    setData((previous) => (previous ? { ...previous, profile } : previous));
    setNotice(t("profileSaved"));
  };
  const selectView = (value: StudioView) => {
    setView(value);
    setNotice("");
  };
  const editSection = (section: Section | "new") => {
    setEditingSection(section);
    setNotice("");
  };
  const sectionsChanged = (update: (sections: Section[]) => Section[], message: string) => {
    setData((previous) => previous ? { ...previous, sections: update(previous.sections) } : previous);
    setNotice(message);
  };
  return {
    data,
    loading,
    error,
    busy,
    view,
    editing,
    editingSection,
    notice,
    login,
    logout,
    saved,
    removed,
    profileSaved,
    selectView,
    editSection,
    closeSection: () => setEditingSection(null),
    sectionsChanged,
    edit: setEditing,
    newProject: () => {
      setEditing("new");
      setNotice("");
    },
    closeEditor: () => setEditing(null),
    reload,
  };
}
