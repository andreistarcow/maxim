"use client";
import { categoryMessage } from "@/lib/localized-content";
import { useTranslations } from "next-intl";
import { sitePath } from "@/lib/site-path";
import type { Project } from "@/lib/types";
import { categories } from "@/lib/types";
import { useProjectEditor } from "./use-project-editor";
import { CropEditor } from "./crop-editor";
export function ProjectEditor({
  project,
  onSaved,
  onRemoved,
  onClose,
}: {
  project: Project | null;
  onSaved: (project: Project) => void;
  onRemoved: (id: string) => void;
  onClose: () => void;
}) {
  const t = useTranslations();
  const editor = useProjectEditor(project, onSaved, onRemoved, onClose);
  return (
    <>
      <form className="project-editor" onSubmit={editor.save}>
        <div className="editor-heading">
          <div>
            <button
              type="button"
              className="back-editor"
              onClick={editor.cancel}
            >{t("backEditor")}</button>
            <h1>{project ? t("editProject") : t("newProject")}</h1>
          </div>
          <button
            className="primary-button"
            type="submit"
            disabled={editor.busy || editor.uploading}
          >
            {editor.busy
              ? t("saving")
              : editor.draft.published
                ? t("savePublish")
                : t("saveDraft")}
          </button>
        </div>
        {editor.error && (
          <p role="alert" className="form-error">
            {editor.error}
          </p>
        )}
        <div className="editor-columns">
          <div className="editor-fields">
            <label>{t("projectTitle")}<input
                required
                maxLength={100}
                value={editor.draft.title}
                onChange={editor.change("title")}
                placeholder={t("projectTitlePlaceholder")}
              />
            </label>
            <div className="form-pair">
              <label>{t("discipline")}<select
                  value={editor.draft.category}
                  onChange={editor.change("category")}
                >
                  {categories.map((category) => (
                    <option key={category} value={category}>{t(categoryMessage(category))}</option>
                  ))}
                </select>
              </label>
              <label>{t("year")}<input
                  required
                  pattern="(19|20)[0-9]{2}"
                  value={editor.draft.year}
                  onChange={editor.change("year")}
                  inputMode="numeric"
                  maxLength={4}
                />
              </label>
            </div>
            <label>{t("summary")}<textarea
                rows={2}
                maxLength={240}
                value={editor.draft.summary}
                onChange={editor.change("summary")}
                placeholder={t("summaryPlaceholder")}
                required={editor.draft.published}
              />
            </label>
            <label>{t("story")}<textarea
                rows={8}
                maxLength={12000}
                value={editor.draft.description}
                onChange={editor.change("description")}
                placeholder={t("storyPlaceholder")}
                required={editor.draft.published}
              />
            </label>
            <div className="form-pair">
              <label>{t("yourRole")}<input
                  maxLength={160}
                  value={editor.draft.role}
                  onChange={editor.change("role")}
                  placeholder={t("rolePlaceholder")}
                />
              </label>
              <label>{t("tools")}<input
                  maxLength={240}
                  value={editor.draft.tools}
                  onChange={editor.change("tools")}
                  placeholder="Blender, Figma…"
                />
              </label>
            </div>
            <label>{t("projectUrl")}<span className="input-hint">
                /work/{editor.draft.slug || "project-name"}
              </span>
              <input
                required
                pattern="[a-z0-9]+(-[a-z0-9]+)*"
                maxLength={120}
                value={editor.draft.slug}
                onChange={editor.change("slug")}
              />
            </label>
            <details className="translation-editor">
<summary>{t("russianContent")}</summary>
<p className="input-hint">{t("russianHint")}</p>
<label>{t("projectTitle")}<input lang="ru" maxLength={100} value={editor.draft.ru?.title ?? ""} onChange={editor.changeRussian("title")} /></label>
<label>{t("summary")}<textarea lang="ru" maxLength={240} value={editor.draft.ru?.summary ?? ""} onChange={editor.changeRussian("summary")} /></label>
<label>{t("story")}<textarea lang="ru" maxLength={12000} value={editor.draft.ru?.description ?? ""} onChange={editor.changeRussian("description")} /></label>
<label>{t("yourRole")}<input lang="ru" maxLength={160} value={editor.draft.ru?.role ?? ""} onChange={editor.changeRussian("role")} /></label>
<label>{t("tools")}<input lang="ru" maxLength={240} value={editor.draft.ru?.tools ?? ""} onChange={editor.changeRussian("tools")} /></label>
</details>
<div className="publish-panel">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={editor.draft.published}
                  onChange={editor.setPublished}
                />
                <span>{t("publish")}<small>{t("draftPrivacy")}</small>
                </span>
              </label>
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={editor.draft.demo}
                  onChange={editor.setDemo}
                />
                <span>{t("labelDemo")}</span>
              </label>
            </div>
          </div>
          <div className="image-editor">
            <div className="image-heading">
              <h2>{t("projectImages")}</h2>
              <span>{editor.draft.images.length} / 30</span>
            </div>
            <p className="input-hint">{t("projectImagesHelp")}</p>
            <label
              className={`upload-zone ${editor.uploading ? "uploading" : ""}`}
            >
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif,image/gif"
                multiple
                onChange={editor.upload}
                disabled={editor.uploading || editor.busy}
              />
              <span className="upload-symbol" aria-hidden="true">
                ＋
              </span>
              <strong>
                {editor.uploading
                  ? t("uploading")
                  : t("upload")}
              </strong>
              <span>{t("imageFormats")}</span>
            </label>
            <div className="image-list">
              {editor.draft.images.map((image, index) => (
                <div key={image.id} className="image-item">
                  <div className="image-item-preview">
                    <img
                      src={sitePath(image.thumb)}
                      alt={image.alt}
                      style={{
                        objectFit:
                          image.thumbnailMode === "custom"
                            ? "contain"
                            : "cover",
                      }}
                    />
                    <span>{index === 0 ? t("cover") : t("imageNumber", {number: index + 1})}</span>
                  </div>
                  <div className="image-item-controls">
                    <label>{t("imageDescription")}<input
                        value={image.alt}
                        onChange={editor.imageAlt(image.id)}
                        required
                        maxLength={300}
                      />
                    </label>
                    <label>{t("russianAlt")}<input lang="ru" value={image.altRu ?? ""} onChange={editor.imageAlt(image.id, "altRu")} maxLength={300} /></label>
<div className="image-buttons">
                      <button
                        type="button"
                        onClick={() => editor.openCrop(image)}
                        disabled={
                          editor.uploading || image.id.startsWith("demo-")
                        }
                      >{t("adjustCrop")}</button>
                      <label className="file-button">{t("customThumbnail")}<input
                          type="file"
                          accept="image/jpeg,image/png,image/webp,image/avif,image/gif"
                          onChange={editor.customThumbnail(image)}
                          disabled={editor.uploading}
                        />
                      </label>
                      <a href={sitePath(image.url)} target="_blank" rel="noreferrer">{t("fullImage")}</a>
                    </div>
                    <div className="image-order">
                      <span>
                        {image.thumbnailMode === "custom"
                          ? t("uncroppedThumbnail")
                          : image.thumbnailMode === "manual"
                            ? t("manualCrop")
                            : t("autoPreview")}
                      </span>
                      <div>
                        <button
                          type="button"
                          aria-label={t("imageEarlier", {number: index + 1})}
                          disabled={index === 0 || editor.uploading}
                          onClick={() => editor.moveImage(index, -1)}
                        >
                          ↑
                        </button>
                        <button
                          type="button"
                          aria-label={t("imageLater", {number: index + 1})}
                          disabled={
                            index === editor.draft.images.length - 1 ||
                            editor.uploading
                          }
                          onClick={() => editor.moveImage(index, 1)}
                        >
                          ↓
                        </button>
                        <button
                          type="button"
                          onClick={() => editor.removeImage(image.id)}
                          disabled={editor.uploading}
                        >{t("remove")}</button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="editor-actions">
          <button
            type="button"
            className="quiet-button"
            onClick={editor.cancel}
            disabled={editor.busy || editor.uploading}
          >{t("cancel")}</button>
          {project && (
            <button
              type="button"
              className="danger-button"
              onClick={editor.remove}
              disabled={editor.busy || editor.uploading}
            >{t("deleteProject")}</button>
          )}
          <button
            type="submit"
            className="primary-button"
            disabled={editor.busy || editor.uploading}
          >
            {editor.busy
              ? t("saving")
              : editor.draft.published
                ? t("savePublish")
                : t("saveDraft")}
          </button>
        </div>
      </form>
      {editor.cropImage && (
        <CropEditor
          image={editor.cropImage}
          onSave={editor.updateImage}
          onClose={editor.closeCrop}
        />
      )}
    </>
  );
}
