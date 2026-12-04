"use client";
import { useTranslations } from "next-intl";
import { sitePath } from "@/lib/site-path";
import type { Media } from "@/lib/types";
import { useLightbox } from "./use-lightbox";
export function ProjectGallery({
  images,
  title,
}: {
  images: Media[];
  title: string;
}) {
  const t = useTranslations();
  const viewer = useLightbox(images.length);
  const current = images[viewer.index];
  return (
    <>
      <div className="detail-gallery">
        {images.map((image, index) => (
          <figure key={image.id}>
            <button
              className="detail-image-button"
              onClick={() => viewer.open(index)}
              aria-label={t("enlarge", {alt: image.alt})}
            >
              <img
                src={sitePath(image.url)}
                alt={image.alt}
                width={image.width}
                height={image.height}
                loading={index ? "lazy" : "eager"}
              />
              <span className="image-expand" aria-hidden="true">{t("fullSize")}</span>
            </button>
            <figcaption>
              <span>{image.alt}</span>
              <span>
                {image.width} × {image.height}
              </span>
            </figcaption>
          </figure>
        ))}
      </div>
      <dialog
        ref={viewer.dialog}
        className="lightbox"
        onCancel={viewer.close}
        onClose={viewer.close}
        aria-label={t("imageViewer", {title})}
      >
        <div className="lightbox-bar">
          <span>
            {viewer.index + 1} / {images.length}
          </span>
          <div>
            <button onClick={viewer.toggleZoom}>
              {viewer.zoomed ? t("fitScreen") : t("zoom")}
            </button>
            {current && (
              <a href={sitePath(current.url)} target="_blank" rel="noreferrer">{t("original")}</a>
            )}
            <button
              onClick={viewer.close}
              autoFocus
              aria-label={t("closeViewer")}
            >{t("close")}</button>
          </div>
        </div>
        {viewer.opened && current && (
          <div className={`lightbox-stage ${viewer.zoomed ? "zoomed" : ""}`}>
            <img src={sitePath(current.url)} alt={current.alt} />
          </div>
        )}
        <div className="lightbox-bottom">
          <button
            onClick={viewer.previous}
            disabled={images.length < 2}
            aria-label={t("previousImage")}
          >{t("previous")}</button>
          <span>{current?.alt}</span>
          <button
            onClick={viewer.next}
            disabled={images.length < 2}
            aria-label={t("nextImage")}
          >{t("next")}</button>
        </div>
      </dialog>
    </>
  );
}
