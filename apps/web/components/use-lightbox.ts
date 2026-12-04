"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Media } from "@/lib/types";

export function isLongArtwork(image: Media) {
  return image.height >= image.width * 2.5;
}

export function useLightbox(images: Media[]) {
  const dialog = useRef<HTMLDialogElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const count = images.length;
  const [index, setIndex] = useState(0);
  const [alternateScale, setAlternateScale] = useState(false);
  const [opened, setOpened] = useState(false);
  const current = images[index];
  const long = current && isLongArtwork(current);
  const reading = long && !alternateScale;
  const zoomed = !long && alternateScale;
  const scaleAction: "fitScreen" | "fitWidth" | "zoom" =
    reading || zoomed ? "fitScreen" : long ? "fitWidth" : "zoom";
  const open = useCallback((value: number) => {
    setIndex(value);
    setAlternateScale(false);
    setOpened(true);
    dialog.current?.showModal();
  }, []);
  const close = useCallback(() => {
    dialog.current?.close();
    setOpened(false);
    setAlternateScale(false);
  }, []);
  const next = useCallback(() => {
    setIndex((value) => (value + 1) % count);
    setAlternateScale(false);
  }, [count]);
  const previous = useCallback(() => {
    setIndex((value) => (value - 1 + count) % count);
    setAlternateScale(false);
  }, [count]);
  useEffect(() => {
    stage.current?.scrollTo(0, 0);
  }, [index, alternateScale, opened]);
  useEffect(() => {
    if (!opened) return;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handleKey = (event: KeyboardEvent) => {
      if (count > 1 && event.key === "ArrowRight") next();
      if (count > 1 && event.key === "ArrowLeft") previous();
    };
    window.addEventListener("keydown", handleKey);
    return () => {
      document.body.style.overflow = overflow;
      window.removeEventListener("keydown", handleKey);
    };
  }, [opened, next, previous, count]);
  return {
    dialog,
    stage,
    current,
    index,
    zoomed,
    reading,
    scaleAction,
    opened,
    open,
    close,
    next,
    previous,
    toggleScale: () => setAlternateScale((value) => !value),
  };
}
