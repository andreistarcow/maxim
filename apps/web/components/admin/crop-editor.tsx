"use client";
import { useTranslations } from "next-intl";
import { sitePath } from "@/lib/site-path";
import type { Media } from "@/lib/types";
import { useCropEditor } from "./use-crop-editor";
export function CropEditor({
  image,
  onSave,
  onClose,
}: {
  image: Media;
  onSave: (image: Media) => void;
  onClose: () => void;
}) {
  const t = useTranslations();
  const crop = useCropEditor(image, onSave, onClose);
  return (
    <dialog
      ref={crop.dialog}
      className="crop-dialog"
      onCancel={crop.close}
      aria-labelledby="crop-title"
    >
      <div className="editor-heading">
        <h2 id="crop-title">{t("adjustThumbnail")}</h2>
        <button
          type="button"
          className="quiet-button"
          onClick={crop.close}
          disabled={crop.busy}
        >{t("close")}</button>
      </div>
      <p>{t("cropHelp")}</p>
      <div className="crop-preview">
        <img
          src={sitePath(image.url)}
          alt={t("cropPreview")}
          style={{ objectPosition: `${crop.x * 100}% ${crop.y * 100}%` }}
        />
      </div>
      <label className="range-label">{t("horizontalPosition")}<input
          type="range"
          min="0"
          max="1"
          step="0.01"
          value={crop.x}
          onChange={crop.changeX}
        />
      </label>
      <label className="range-label">{t("verticalPosition")}<input
          type="range"
          min="0"
          max="1"
          step="0.01"
          value={crop.y}
          onChange={crop.changeY}
        />
      </label>
      {crop.error && (
        <p className="form-error" role="alert">
          {crop.error}
        </p>
      )}
      <div className="editor-actions">
        <button
          type="button"
          className="quiet-button"
          onClick={crop.auto}
          disabled={crop.busy}
        >{t("automaticCrop")}</button>
        <button
          type="button"
          className="primary-button"
          onClick={crop.save}
          disabled={crop.busy}
        >
          {crop.busy ? t("saving") : t("saveCrop")}
        </button>
      </div>
    </dialog>
  );
}
