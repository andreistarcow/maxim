"use client";
import type { Profile } from "@/lib/types";
import { useProfileEditor } from "./use-profile-editor";
export function ProfileEditor({
  profile,
  onSaved,
}: {
  profile: Profile;
  onSaved: (profile: Profile) => void;
}) {
  const editor = useProfileEditor(profile, onSaved);
  return (
    <form className="profile-editor" onSubmit={editor.save}>
      <div className="editor-heading">
        <div>
          <h1>Your profile</h1>
          <p>The person behind the work.</p>
        </div>
        <button className="primary-button" disabled={editor.busy}>
          {editor.busy ? "Saving…" : "Save profile"}
        </button>
      </div>
      {editor.error && (
        <p role="alert" className="form-error">
          {editor.error}
        </p>
      )}
      <div className="profile-fields">
        <label>
          Name
          <input
            required
            maxLength={80}
            value={editor.draft.name}
            onChange={editor.change("name")}
          />
        </label>
        <label>
          Homepage headline
          <input
            required
            maxLength={100}
            value={editor.draft.headline}
            onChange={editor.change("headline")}
          />
          <span className="input-hint">
            A short statement works best. Aim for 3–5 words.
          </span>
        </label>
        <label>
          Introduction
          <textarea
            required
            rows={3}
            maxLength={240}
            value={editor.draft.intro}
            onChange={editor.change("intro")}
          />
        </label>
        <label>
          About you
          <textarea
            rows={6}
            maxLength={2000}
            value={editor.draft.about}
            onChange={editor.change("about")}
          />
        </label>
        <label>
          Contact email
          <input
            type="email"
            value={editor.draft.email}
            onChange={editor.change("email")}
            placeholder="Your real contact email"
          />
          <span className="input-hint">
            Shown publicly as the contact link.
          </span>
        </label>
        <label>
          Availability
          <input
            maxLength={100}
            value={editor.draft.availability}
            onChange={editor.change("availability")}
            placeholder="Open to full-time roles and collaborations"
          />
        </label>
        <div className="form-pair">
          <label>
            Behance URL
            <input
              type="url"
              pattern="https://.*"
              value={editor.draft.behance}
              onChange={editor.change("behance")}
              placeholder="https://behance.net/…"
            />
          </label>
          <label>
            Dribbble URL
            <input
              type="url"
              pattern="https://.*"
              value={editor.draft.dribbble}
              onChange={editor.change("dribbble")}
              placeholder="https://dribbble.com/…"
            />
          </label>
        </div>
      </div>
    </form>
  );
}
