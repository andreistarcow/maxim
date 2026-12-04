"use client";
import { useState, type ChangeEvent } from "react";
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
  const jumpToSection = (event: ChangeEvent<HTMLSelectElement>) => {
    const target = document.getElementById(`section-${event.currentTarget.value}`);
    if (target) {
      window.location.assign(`#${target.id}`);
      target.querySelector("h2")?.focus({ preventScroll: true });
    }
  };
  return {
    category,
    selectCategory: setCategory,
    jumpToSection,
    compact,
    toggleDensity: () => setCompact((value) => !value),
    filters,
    visible,
  };
}
