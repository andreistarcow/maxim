"use client";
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
  const crop = useCropEditor(image, onSave, onClose);
  return (
    <dialog
      ref={crop.dialog}
      className="crop-dialog"
      onCancel={crop.close}
      aria-labelledby="crop-title"
    >
      <div className="editor-heading">
        <h2 id="crop-title">Adjust thumbnail</h2>
        <button
          type="button"
          className="quiet-button"
          onClick={crop.close}
          disabled={crop.busy}
        >
          Close ×
        </button>
      </div>
      <p>
        The 4:3 thumbnail changes. Your full image stays intact. Saving applies
        immediately.
      </p>
      <div className="crop-preview">
        <img
          src={sitePath(image.url)}
          alt="Thumbnail crop preview"
          style={{ objectPosition: `${crop.x * 100}% ${crop.y * 100}%` }}
        />
      </div>
      <label className="range-label">
        Horizontal position
        <input
          type="range"
          min="0"
          max="1"
          step="0.01"
          value={crop.x}
          onChange={crop.changeX}
        />
      </label>
      <label className="range-label">
        Vertical position
        <input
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
        >
          Use automatic crop
        </button>
        <button
          type="button"
          className="primary-button"
          onClick={crop.save}
          disabled={crop.busy}
        >
          {crop.busy ? "Saving…" : "Save crop"}
        </button>
      </div>
    </dialog>
  );
}
