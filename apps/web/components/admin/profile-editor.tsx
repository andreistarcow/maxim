"use client";
import { useTranslations } from "next-intl";
import type { Profile } from "@/lib/types";
import { useProfileEditor } from "./use-profile-editor";
export function ProfileEditor({
  profile,
  onSaved,
}: {
  profile: Profile;
  onSaved: (profile: Profile) => void;
}) {
  const t = useTranslations();
  const editor = useProfileEditor(profile, onSaved);
  return (
    <form className="profile-editor" onSubmit={editor.save}>
      <div className="editor-heading">
        <div>
          <h1>{t("yourProfile")}</h1>
          <p>{t("profileIntro")}</p>
        </div>
        <button className="primary-button" disabled={editor.busy}>
          {editor.busy ? t("saving") : t("saveProfile")}
        </button>
      </div>
      {editor.error && (
        <p role="alert" className="form-error">
          {editor.error}
        </p>
      )}
      <div className="profile-fields">
        <label>{t("name")}<input
            required
            maxLength={80}
            value={editor.draft.name}
            onChange={editor.change("name")}
          />
        </label>
        <label>{t("headline")}<input
            required
            maxLength={100}
            value={editor.draft.headline}
            onChange={editor.change("headline")}
          />
          <span className="input-hint">{t("headlineHint")}</span>
        </label>
        <label>{t("introduction")}<textarea
            required
            rows={3}
            maxLength={240}
            value={editor.draft.intro}
            onChange={editor.change("intro")}
          />
        </label>
        <label>{t("aboutYou")}<textarea
            rows={6}
            maxLength={2000}
            value={editor.draft.about}
            onChange={editor.change("about")}
          />
        </label>
        <details className="translation-editor">
<summary>{t("russianContent")}</summary>
<p className="input-hint">{t("russianHint")}</p>
<label>{t("name")}<input lang="ru" maxLength={80} value={editor.draft.ru?.name ?? ""} onChange={editor.changeRussian("name")} /></label>
<label>{t("headline")}<input lang="ru" maxLength={100} value={editor.draft.ru?.headline ?? ""} onChange={editor.changeRussian("headline")} /></label>
<label>{t("introduction")}<textarea lang="ru" maxLength={240} value={editor.draft.ru?.intro ?? ""} onChange={editor.changeRussian("intro")} /></label>
<label>{t("aboutYou")}<textarea lang="ru" maxLength={2000} value={editor.draft.ru?.about ?? ""} onChange={editor.changeRussian("about")} /></label>
<label>{t("availability")}<input lang="ru" maxLength={100} value={editor.draft.ru?.availability ?? ""} onChange={editor.changeRussian("availability")} /></label>
</details>
<label>{t("email")}<input
            type="email"
            value={editor.draft.email}
            onChange={editor.change("email")}
            placeholder={t("emailPlaceholder")}
          />
          <span className="input-hint">{t("emailHint")}</span>
        </label>
        <label>{t("availability")}<input
            maxLength={100}
            value={editor.draft.availability}
            onChange={editor.change("availability")}
            placeholder={t("availabilityPlaceholder")}
          />
        </label>
        <div className="form-pair">
          <label>{t("behanceUrl")}<input
              type="url"
              pattern="https://.*"
              value={editor.draft.behance}
              onChange={editor.change("behance")}
              placeholder="https://behance.net/…"
            />
          </label>
          <label>{t("dribbbleUrl")}<input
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
