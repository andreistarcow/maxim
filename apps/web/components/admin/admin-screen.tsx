"use client";
import { LanguageSwitch } from "../language-switch";
import { BrandLogo } from "../brand-logo";
import { categoryMessage } from "@/lib/localized-content";
import { useTranslations } from "next-intl";
import { sitePath } from "@/lib/site-path";
import { Link } from "@/i18n/navigation";
import { useAdmin } from "./use-admin";
import { ProjectEditor } from "./project-editor";
import { ProfileEditor } from "./profile-editor";
import { SectionList } from "./section-list";
import { SectionEditor } from "./section-editor";
export function AdminScreen() {
  const t = useTranslations();
  const admin = useAdmin();
  if (admin.loading)
    return (
      <main id="main" className="admin-loading" aria-busy="true">{t("openingStudio")}</main>
    );
  if (!admin.data)
    return (
      <main id="main" className="login-page">
        <Link href="/" className="login-brand">
          <BrandLogo />
          {t("designerName")}
        </Link>
        <LanguageSwitch />
      <form className="login-form" onSubmit={admin.login}>
          <h1>{t("loginTitle")}</h1>
          <p>{t("loginDescription")}</p>
          <label>{t("username")}<input name="username" autoComplete="username" required autoFocus />
          </label>
          <label>{t("password")}<input
              name="password"
              type="password"
              autoComplete="current-password"
              required
            />
          </label>
          {admin.error && (
            <p role="alert" className="form-error">
              {admin.error}
            </p>
          )}
          <button className="primary-button" disabled={admin.busy}>
            {admin.busy ? t("signingIn") : t("signIn")}
          </button>
          <Link className="login-return" href="/">{t("backToPortfolio")}</Link>
        </form>
        <p className="login-footnote">{t("loginFootnote")}</p>
      </main>
    );
  return (
    <div className="admin-shell" data-ui>
      <header className="admin-header">
        <Link className="wordmark" href="/">
          <BrandLogo />
          <span>
            {admin.data.profile.name}
            <span className="header-role">{t("studio")}</span>
          </span>
        </Link>
        <div>
          {!admin.editing && !admin.editingSection && <LanguageSwitch />}
          <Link href="/" target="_blank">{t("viewPortfolio")}</Link>
          <button
            className="quiet-button"
            onClick={admin.logout}
            disabled={admin.busy}
          >{t("signOut")}</button>
        </div>
      </header>
      <main id="main" className="admin-main">
        {!admin.editing && !admin.editingSection && (
          <nav className="admin-tabs" aria-label={t("studioSections")}>
            <button
              aria-current={admin.view === "work" ? "page" : undefined}
              onClick={() => admin.selectView("work")}
            >{t("yourWork")}<span>{admin.data.projects.length}</span>
            </button>
            <button
              aria-current={admin.view === "sections" ? "page" : undefined}
              onClick={() => admin.selectView("sections")}
            >{t("sections")}</button>
            <button
              aria-current={admin.view === "profile" ? "page" : undefined}
              onClick={() => admin.selectView("profile")}
            >{t("profileContact")}</button>
          </nav>
        )}
        {admin.notice && (
          <p role="status" className="form-notice">
            {admin.notice}
          </p>
        )}
        {admin.error && (
          <p role="alert" className="form-error">
            {admin.error}
          </p>
        )}
        {admin.editing ? (
          <ProjectEditor
            key={typeof admin.editing === "string" ? "new" : admin.editing.id}
            project={admin.editing === "new" ? null : admin.editing}
            onSaved={admin.saved}
            onRemoved={admin.removed}
            onClose={admin.closeEditor}
          />
        ) : admin.editingSection ? (
          <SectionEditor
            key={admin.editingSection === "new" ? "new" : admin.editingSection.id}
            section={admin.editingSection === "new" ? null : admin.editingSection}
            projects={admin.data.projects}
            onChange={admin.sectionsChanged}
            onClose={admin.closeSection}
          />
        ) : admin.view === "sections" ? (
          <SectionList
            sections={admin.data.sections}
            onEdit={admin.editSection}
            onChange={admin.sectionsChanged}
          />
        ) : admin.view === "profile" ? (
          <ProfileEditor
            profile={admin.data.profile}
            onSaved={admin.profileSaved}
          />
        ) : (
          <>
            <div className="editor-heading">
              <div>
                <h1>{t("yourWork")}</h1>
                <p>{t("workIntro")}</p>
              </div>
              <button className="primary-button" onClick={admin.newProject}>{t("addProject")}</button>
            </div>
            {admin.data.projects.some((project) => project.demo) && (
              <div className="demo-notice">{t("sampleNotice")}</div>
            )}
            <div className="admin-projects">
              {admin.data.projects.map((project) => (
                <button
                  key={project.id}
                  className="admin-project"
                  onClick={() => admin.edit(project)}
                >
                  {project.images[0] ? (
                    <img src={sitePath(project.images[0].thumb)} alt="" />
                  ) : (
                    <span className="no-cover">{t("noCover")}</span>
                  )}
                  <span className="admin-project-title">
                    <strong>{project.title}</strong>
                    <span>
                      {t(categoryMessage(project.category))}
                      {project.demo ? " · " + t("demoShort") : ""}
                    </span>
                  </span>
                  <span
                    className={`project-status ${project.published ? "published" : ""}`}
                  >
                    {project.published ? t("published") : t("draft")}
                  </span>
                  <span className="admin-edit-label">{t("edit")}</span>
                </button>
              ))}
            </div>
            {!admin.data.projects.length && (
              <div className="admin-empty">
                <h2>{t("firstProject")}</h2>
                <p>{t("firstProjectDescription")}</p>
                <button className="primary-button" onClick={admin.newProject}>{t("addFirstProject")}</button>
              </div>
            )}
          </>
        )}
      </main>
      <footer className="admin-footer">{t("studioFooter")}</footer>
    </div>
  );
}
