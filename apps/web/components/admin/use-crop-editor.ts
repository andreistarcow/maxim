"use client";
import { useAdminError } from "./use-admin-error";
import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { api } from "@/lib/api";
import type { Media } from "@/lib/types";
export function useCropEditor(
  image: Media,
  onSave: (image: Media) => void,
  onClose: () => void,
) {
  const dialog = useRef<HTMLDialogElement>(null);
  const messageOf = useAdminError();
  const [x, setX] = useState(image.crop?.x ?? 0.5);
  const [y, setY] = useState(image.crop?.y ?? 0.5);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    dialog.current?.showModal();
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = overflow;
    };
  }, []);
  const save = async (auto: boolean) => {
    setBusy(true);
    setError("");
    try {
      onSave(
        await api<Media>(`admin/media/${image.id}/crop`, {
          method: "POST",
          body: JSON.stringify({ x, y, auto }),
        }),
      );
    } catch (error) {
      setError(messageOf(error));
    } finally {
      setBusy(false);
    }
  };
  return {
    dialog,
    x,
    y,
    busy,
    error,
    changeX: (event: ChangeEvent<HTMLInputElement>) =>
      setX(Number(event.target.value)),
    changeY: (event: ChangeEvent<HTMLInputElement>) =>
      setY(Number(event.target.value)),
    save: () => save(false),
    auto: () => save(true),
    close: onClose,
  };
}
