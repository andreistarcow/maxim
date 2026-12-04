"use client";
import { useState, type ChangeEvent, type FormEvent } from "react";
import { api, messageOf } from "@/lib/api";
import type { Profile } from "@/lib/types";
export function useProfileEditor(
  profile: Profile,
  onSaved: (profile: Profile) => void,
) {
  const [draft, setDraft] = useState(profile);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const change =
    (name: keyof Profile) =>
    (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      const value = event.target.value;
      setDraft((previous) => ({ ...previous, [name]: value }));
    };
  const save = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      onSaved(
        await api<Profile>("admin/profile", {
          method: "PUT",
          body: JSON.stringify(draft),
        }),
      );
    } catch (error) {
      setError(messageOf(error));
    } finally {
      setBusy(false);
    }
  };
  return { draft, busy, error, change, save };
}
