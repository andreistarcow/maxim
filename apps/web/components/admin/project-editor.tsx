"use client";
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
            >
              ← Back to work
            </button>
            <h1>{project ? "Edit project" : "New project"}</h1>
          </div>
          <button
            className="primary-button"
            type="submit"
            disabled={editor.busy || editor.uploading}
          >
            {editor.busy
              ? "Saving…"
              : editor.draft.published
                ? "Save & publish"
                : "Save draft"}
          </button>
        </div>
        {editor.error && (
          <p role="alert" className="form-error">
            {editor.error}
          </p>
        )}
        <div className="editor-columns">
          <div className="editor-fields">
            <label>
              Project title
              <input
                required
                maxLength={100}
                value={editor.draft.title}
                onChange={editor.change("title")}
                placeholder="A name for this project"
              />
            </label>
            <div className="form-pair">
              <label>
                Discipline
                <select
                  value={editor.draft.category}
                  onChange={editor.change("category")}
                >
                  {categories.map((category) => (
                    <option key={category}>{category}</option>
                  ))}
                </select>
              </label>
              <label>
                Year
                <input
                  required
                  pattern="(19|20)[0-9]{2}"
                  value={editor.draft.year}
                  onChange={editor.change("year")}
                  inputMode="numeric"
                  maxLength={4}
                />
              </label>
            </div>
            <label>
              Short description
              <textarea
                rows={2}
                maxLength={240}
                value={editor.draft.summary}
                onChange={editor.change("summary")}
                placeholder="The idea in one or two sentences."
                required={editor.draft.published}
              />
            </label>
            <label>
              Project story
              <textarea
                rows={8}
                maxLength={12000}
                value={editor.draft.description}
                onChange={editor.change("description")}
                placeholder="The brief, your approach, and what you made. Explain your contribution."
                required={editor.draft.published}
              />
            </label>
            <div className="form-pair">
              <label>
                Your role
                <input
                  maxLength={160}
                  value={editor.draft.role}
                  onChange={editor.change("role")}
                  placeholder="Art direction, design"
                />
              </label>
              <label>
                Tools
                <input
                  maxLength={240}
                  value={editor.draft.tools}
                  onChange={editor.change("tools")}
                  placeholder="Blender, Figma…"
                />
              </label>
            </div>
            <label>
              Project URL
              <span className="input-hint">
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
            <div className="publish-panel">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={editor.draft.published}
                  onChange={editor.setPublished}
                />
                <span>
                  Publish on portfolio
                  <small>Drafts are visible only in your admin.</small>
                </span>
              </label>
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={editor.draft.demo}
                  onChange={editor.setDemo}
                />
                <span>Label as demo project</span>
              </label>
            </div>
          </div>
          <div className="image-editor">
            <div className="image-heading">
              <h2>Project images</h2>
              <span>{editor.draft.images.length} / 30</span>
            </div>
            <p className="input-hint">
              The first image is your cover. Full images are never cropped. Use
              an automatic preview or upload a separate, uncropped thumbnail.
              Thumbnail changes apply immediately, including on published work.
            </p>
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
                  ? "Uploading & preparing previews…"
                  : "Upload full images"}
              </strong>
              <span>JPEG, PNG, WebP, AVIF or GIF · up to 20 MB each</span>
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
                    <span>{index === 0 ? "Cover" : `Image ${index + 1}`}</span>
                  </div>
                  <div className="image-item-controls">
                    <label>
                      Image description
                      <input
                        value={image.alt}
                        onChange={editor.imageAlt(image.id)}
                        required
                        maxLength={300}
                      />
                    </label>
                    <div className="image-buttons">
                      <button
                        type="button"
                        onClick={() => editor.openCrop(image)}
                        disabled={
                          editor.uploading || image.id.startsWith("demo-")
                        }
                      >
                        Adjust crop
                      </button>
                      <label className="file-button">
                        Custom thumbnail
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp,image/avif,image/gif"
                          onChange={editor.customThumbnail(image)}
                          disabled={editor.uploading}
                        />
                      </label>
                      <a href={sitePath(image.url)} target="_blank" rel="noreferrer">
                        Full image ↗
                      </a>
                    </div>
                    <div className="image-order">
                      <span>
                        {image.thumbnailMode === "custom"
                          ? "Custom thumbnail · no crop"
                          : image.thumbnailMode === "manual"
                            ? "Adjusted 4:3 crop"
                            : "Automatic 4:3 preview"}
                      </span>
                      <div>
                        <button
                          type="button"
                          aria-label={`Move image ${index + 1} earlier`}
                          disabled={index === 0 || editor.uploading}
                          onClick={() => editor.moveImage(index, -1)}
                        >
                          ↑
                        </button>
                        <button
                          type="button"
                          aria-label={`Move image ${index + 1} later`}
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
                        >
                          Remove
                        </button>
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
          >
            Cancel
          </button>
          {project && (
            <button
              type="button"
              className="danger-button"
              onClick={editor.remove}
              disabled={editor.busy || editor.uploading}
            >
              Delete project
            </button>
          )}
          <button
            type="submit"
            className="primary-button"
            disabled={editor.busy || editor.uploading}
          >
            {editor.busy
              ? "Saving…"
              : editor.draft.published
                ? "Save & publish"
                : "Save draft"}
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
