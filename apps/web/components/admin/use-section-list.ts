"use client";
import { useTranslations } from "next-intl";
import { api } from "@/lib/api";
import type { Section } from "@/lib/types";
import { useSectionMutation, type SectionsChanged } from "./use-section-mutation";

export function useSectionList(onChange: SectionsChanged) {
  const t = useTranslations();
  const { busy, error, run } = useSectionMutation();

  const move = (id: string, direction: "up" | "down") => run(async () => {
    const ordered = await api<Section[]>(`admin/sections/${id}/move`, {
      method: "POST",
      body: JSON.stringify({ direction }),
    });
    onChange(() => ordered, t("sectionsReordered"));
  });

  return { busy, error, move };
}
