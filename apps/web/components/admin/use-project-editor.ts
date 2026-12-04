"use client";
import { useTranslations } from "next-intl";
import { useAdminError } from "./use-admin-error";
import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { api } from "@/lib/api";
import { categories, type Media, type Project } from "@/lib/types";
export type Draft = Omit<Project, "id" | "createdAt" | "updatedAt">;
const emptyDraft = (): Draft => ({
  title: "",
  slug: "",
  category: categories[0],
  year: String(new Date().getFullYear()),
  summary: "",
  description: "",
  role: "",
  tools: "",
  published: false,
  demo: false,
  images: [],
});
const slugify = (value: string) =>
  value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
export function useProjectEditor(
  project: Project | null,
  onSaved: (project: Project) => void,
  onRemoved: (id: string) => void,
  onClose: () => void,
) {
  const t = useTranslations();
  const messageOf = useAdminError();
  const [draft, setDraft] = useState<Draft>(project || emptyDraft);
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [dirty, setDirty] = useState(false);
  const [cropImage, setCropImage] = useState<Media | null>(null);
  useEffect(() => {
    const warn = (event: BeforeUnloadEvent) => {
      if (dirty) event.preventDefault();
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);
  const changeRussian = (field: keyof NonNullable<Draft["ru"]>) =>
    (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      const value = event.currentTarget.value;
      setDirty(true);
      setDraft((previous) => ({...previous, ru: {...previous.ru, [field]: value}}));
    };
  const change =
    (name: keyof Draft) =>
    (
      event: ChangeEvent<
        HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
      >,
    ) => {
      const value = event.currentTarget.value;
      setDirty(true);
      setDraft((previous) => ({
        ...previous,
        [name]: value,
        ...(name === "title" &&
        (!previous.slug || previous.slug === slugify(previous.title))
          ? { slug: slugify(value) }
          : {}),
      }));
    };
  const setPublished = (event: ChangeEvent<HTMLInputElement>) => {
    setDirty(true);
    setDraft((previous) => ({ ...previous, published: event.target.checked }));
  };
  const setDemo = (event: ChangeEvent<HTMLInputElement>) => {
    setDirty(true);
    setDraft((previous) => ({ ...previous, demo: event.target.checked }));
  };
  const uploadOne = async (file: File) => {
    if (file.size > 20 * 1024 * 1024)
      throw new Error(t("fileTooLarge", {name: file.name}));
    const form = new FormData();
    form.append("file", file);
    return api<Media>("admin/upload", { method: "POST", body: form });
  };
  const upload = async (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    event.target.value = "";
    if (!files.length) return;
    if (draft.images.length + files.length > 30) {
      setError(t("imageLimit"));
      return;
    }
    setUploading(true);
    setError("");
    try {
      for (const file of files) {
        const image = await uploadOne(file);
        setDraft((previous) => ({
          ...previous,
          images: [...previous.images, image],
        }));
        setDirty(true);
      }
    } catch (error) {
      setError(messageOf(error));
    } finally {
      setUploading(false);
    }
  };
  const customThumbnail =
    (image: Media) => async (event: ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      event.target.value = "";
      if (!file) return;
      setUploading(true);
      setError("");
      try {
        const source = await uploadOne(file);
        const updated = await api<Media>(`admin/media/${image.id}/thumbnail`, {
          method: "POST",
          body: JSON.stringify({ sourceId: source.id }),
        });
        updateImage(updated);
      } catch (error) {
        setError(messageOf(error));
      } finally {
        setUploading(false);
      }
    };
  const updateImage = (image: Media) => {
    setDraft((previous) => ({
      ...previous,
      images: previous.images.map((item) =>
        item.id === image.id ? { ...image, alt: item.alt, altRu: item.altRu } : item,
      ),
    }));
    setCropImage(null);
    setDirty(true);
  };
  const imageAlt = (id: string, field: "alt" | "altRu" = "alt") => (event: ChangeEvent<HTMLInputElement>) => {
    const alt = event.target.value;
    setDirty(true);
    setDraft((previous) => ({
      ...previous,
      images: previous.images.map((image) =>
        image.id === id ? { ...image, [field]: alt } : image,
      ),
    }));
  };
  const removeImage = (id: string) => {
    setDirty(true);
    setDraft((previous) => ({
      ...previous,
      images: previous.images.filter((image) => image.id !== id),
    }));
  };
  const moveImage = (index: number, offset: number) => {
    setDirty(true);
    setDraft((previous) => {
      const images = [...previous.images];
      [images[index], images[index + offset]] = [
        images[index + offset],
        images[index],
      ];
      return { ...previous, images };
    });
  };
  const save = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const saved = await api<Project>(
        project ? `admin/projects/${project.id}` : "admin/projects",
        { method: project ? "PUT" : "POST", body: JSON.stringify(draft) },
      );
      setDirty(false);
      onSaved(saved);
    } catch (error) {
      setError(messageOf(error));
    } finally {
      setBusy(false);
    }
  };
  const remove = async () => {
    if (
      !project ||
      !window.confirm(
        t("confirmDelete", {title: project.title}),
      )
    )
      return;
    setBusy(true);
    setError("");
    try {
      await api(`admin/projects/${project.id}`, { method: "DELETE" });
      setDirty(false);
      onRemoved(project.id);
    } catch (error) {
      setError(messageOf(error));
    } finally {
      setBusy(false);
    }
  };
  const cancel = () => {
    if (
      !dirty ||
      window.confirm(
        t("confirmDiscard"),
      )
    )
      onClose();
  };
  return {
    draft,
    busy,
    uploading,
    error,
    change,
    changeRussian,
    setPublished,
    setDemo,
    upload,
    customThumbnail,
    imageAlt,
    removeImage,
    moveImage,
    save,
    remove,
    cancel,
    cropImage,
    openCrop: setCropImage,
    closeCrop: () => setCropImage(null),
    updateImage,
  };
}
