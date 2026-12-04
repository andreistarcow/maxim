"use client";
import { useState } from "react";
import type { Project } from "@/lib/types";
export function useGallery(projects: Project[]) {
  const [category, setCategory] = useState("All work");
  const [compact, setCompact] = useState(false);
  const filters = [
    "All work",
    ...Array.from(new Set(projects.map((project) => project.category))),
  ];
  const visible =
    category === "All work"
      ? projects
      : projects.filter((project) => project.category === category);
  return {
    category,
    selectCategory: setCategory,
    compact,
    toggleDensity: () => setCompact((value) => !value),
    filters,
    visible,
  };
}
