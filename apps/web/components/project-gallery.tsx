"use client";
import { useTranslations } from "next-intl";
import { sitePath } from "@/lib/site-path";
import type { Media } from "@/lib/types";
import { isLongArtwork, useLightbox } from "./use-lightbox";
import "./long-art.css";
export function ProjectGallery({
  images,
  title,
}: {
  images: Media[];
  title: string;
}) {
  const t = useTranslations();
  const viewer = useLightbox(images);
  const current = viewer.current;
  return (
    <>
      <div className="detail-gallery">
        {images.map((image, index) => (
          <figure key={image.id}>
            <button
              className={isLongArtwork(image) ? "detail-image-button long-art" : "detail-image-button"}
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
            <button onClick={viewer.toggleScale}>
              {t(viewer.scaleAction)}
            </button>
            {current && (
              <a className="original-link" href={sitePath(current.url)} target="_blank" rel="noreferrer" aria-label={t("original")} title={t("original")}>
                <span>{t("original")}</span>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M13 5h6v6m0-6-9 9M9 6H5v13h13v-4" />
                </svg>
              </a>
            )}
            <button
              className="viewer-close"
              onClick={viewer.close}
              autoFocus
              aria-label={t("closeViewer")}
            >
              <span>{t("close")}</span>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
                <path d="m6 6 12 12M18 6 6 18" />
              </svg>
            </button>
          </div>
        </div>
        {viewer.opened && current && (
          <div
            ref={viewer.stage}
            className={`lightbox-stage ${viewer.reading ? "read-width" : viewer.zoomed ? "zoomed" : ""}`}
            tabIndex={viewer.reading || viewer.zoomed ? 0 : undefined}
            role="region"
            aria-label={current.alt}
          >
            <img src={sitePath(current.url)} alt={current.alt} width={current.width} height={current.height} />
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
