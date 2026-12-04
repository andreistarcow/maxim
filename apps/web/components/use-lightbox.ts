"use client";
import { useCallback, useEffect, useRef, useState } from "react";
export function useLightbox(count: number) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const [opened, setOpened] = useState(false);
  const open = useCallback((value: number) => {
    setIndex(value);
    setZoomed(false);
    setOpened(true);
    dialog.current?.showModal();
  }, []);
  const close = useCallback(() => {
    dialog.current?.close();
    setOpened(false);
    setZoomed(false);
  }, []);
  const next = useCallback(() => {
    setIndex((value) => (value + 1) % count);
    setZoomed(false);
  }, [count]);
  const previous = useCallback(() => {
    setIndex((value) => (value - 1 + count) % count);
    setZoomed(false);
  }, [count]);
  useEffect(() => {
    if (!opened) return;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "ArrowRight") next();
      if (event.key === "ArrowLeft") previous();
    };
    window.addEventListener("keydown", handleKey);
    return () => {
      document.body.style.overflow = overflow;
      window.removeEventListener("keydown", handleKey);
    };
  }, [opened, next, previous]);
  return {
    dialog,
    index,
    zoomed,
    opened,
    open,
    close,
    next,
    previous,
    toggleZoom: () => setZoomed((value) => !value),
  };
}
