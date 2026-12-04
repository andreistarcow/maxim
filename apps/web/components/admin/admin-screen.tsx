"use client";
import { sitePath } from "@/lib/site-path";
import Link from "next/link";
import { useAdmin } from "./use-admin";
import { ProjectEditor } from "./project-editor";
import { ProfileEditor } from "./profile-editor";
export function AdminScreen() {
  const admin = useAdmin();
  if (admin.loading)
    return (
      <main id="main" className="admin-loading" aria-busy="true">
        Opening your studio…
      </main>
    );
  if (!admin.data)
    return (
      <main id="main" className="login-page">
        <Link href="/" className="login-brand">
          <span className="monogram">mp</span> Maxim Presnov
        </Link>
        <form className="login-form" onSubmit={admin.login}>
          <h1>Back in the studio.</h1>
          <p>Sign in to add work and update your portfolio.</p>
          <label>
            Username
            <input name="username" autoComplete="username" required autoFocus />
          </label>
          <label>
            Password
            <input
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
            {admin.busy ? "Signing in…" : "Sign in"}
          </button>
          <Link className="login-return" href="/">
            ← Back to portfolio
          </Link>
        </form>
        <p className="login-footnote">A place for your next good idea.</p>
      </main>
    );
  return (
    <div className="admin-shell" data-ui>
      <header className="admin-header">
        <Link className="wordmark" href="/">
          <span className="monogram">mp</span>
          <span>
            {admin.data.profile.name}
            <span className="header-role">Portfolio studio</span>
          </span>
        </Link>
        <div>
          <Link href="/" target="_blank">
            View portfolio ↗
          </Link>
          <button
            className="quiet-button"
            onClick={admin.logout}
            disabled={admin.busy}
          >
            Sign out
          </button>
        </div>
      </header>
      <main id="main" className="admin-main">
        {!admin.editing && (
          <nav className="admin-tabs" aria-label="Studio sections">
            <button
              aria-current={admin.view === "work" ? "page" : undefined}
              onClick={admin.selectWork}
            >
              Your work <span>{admin.data.projects.length}</span>
            </button>
            <button
              aria-current={admin.view === "profile" ? "page" : undefined}
              onClick={admin.selectProfile}
            >
              Profile & contact
            </button>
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
        ) : admin.view === "profile" ? (
          <ProfileEditor
            profile={admin.data.profile}
            onSaved={admin.profileSaved}
          />
        ) : (
          <>
            <div className="editor-heading">
              <div>
                <h1>Your work</h1>
                <p>A collection worth keeping up to date.</p>
              </div>
              <button className="primary-button" onClick={admin.newProject}>
                ＋ Add project
              </button>
            </div>
            {admin.data.projects.some((project) => project.demo) && (
              <div className="demo-notice">
                The sample projects show how your portfolio can look. Replace
                them with your own work before sharing it with employers.
              </div>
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
                    <span className="no-cover">No cover</span>
                  )}
                  <span className="admin-project-title">
                    <strong>{project.title}</strong>
                    <span>
                      {project.category}
                      {project.demo ? " · Demo" : ""}
                    </span>
                  </span>
                  <span
                    className={`project-status ${project.published ? "published" : ""}`}
                  >
                    {project.published ? "Published" : "Draft"}
                  </span>
                  <span className="admin-edit-label">Edit ↗</span>
                </button>
              ))}
            </div>
            {!admin.data.projects.length && (
              <div className="admin-empty">
                <h2>Your first project starts here.</h2>
                <p>
                  Add images, tell the story, and publish when you’re ready.
                </p>
                <button className="primary-button" onClick={admin.newProject}>
                  Add your first project
                </button>
              </div>
            )}
          </>
        )}
      </main>
      <footer className="admin-footer">Your work, in good company.</footer>
    </div>
  );
}
