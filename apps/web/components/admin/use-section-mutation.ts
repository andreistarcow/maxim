"use client";
import { useState } from "react";
import type { Section } from "@/lib/types";
import { useAdminError } from "./use-admin-error";

export type SectionsChanged = (update: (sections: Section[]) => Section[], message: string) => void;

export function useSectionMutation() {
  const messageOf = useAdminError();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function run(action: () => Promise<void>) {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      await action();
    } catch (error) {
      setError(messageOf(error));
    } finally {
      setBusy(false);
    }
  }

  return { busy, error, run };
}
