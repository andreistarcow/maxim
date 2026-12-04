import { hasLocale } from "next-intl";
import { routing } from "@/i18n/routing";
import { getLocale } from "next-intl/server";
import { categoryMessage, localizedProfile, localizedProject } from "@/lib/localized-content";
import { pageAlternates } from "@/i18n/alternates";
import { getTranslations } from "next-intl/server";
import { sitePath } from "@/lib/site-path";
import type { Metadata } from "next";
import { Link } from "@/i18n/navigation";
import { notFound } from "next/navigation";
import { getPortfolio, getProject } from "@/lib/server";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { ProjectGallery } from "@/components/project-gallery";
export const dynamic = "force-dynamic";
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string; locale: string }>;
}): Promise<Metadata> {
  const {slug, locale} = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  const source = await getProject(slug);
  if (!source) return {title: (await getTranslations({locale}))("projectNotFound")};
  const project = localizedProject(source, locale);
  return {
    alternates: pageAlternates(`/work/${project.slug}`),
    title: project.title,
    description: project.summary,
    openGraph: {
      title: project.title,
      description: project.summary,
      images: project.images[0] ? [sitePath(project.images[0].url)] : [],
    },
  };
}
export default async function ProjectPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const t = await getTranslations();
  const source = await getProject((await params).slug);
  if (!source) notFound();
  const [portfolio, locale] = await Promise.all([getPortfolio(), getLocale()]);
  const project = localizedProject(source, locale);
  const profile = localizedProfile(portfolio.profile, locale);
  const projects = portfolio.projects.map(item => localizedProject(item, locale));
  const next =
    projects[
      (projects.findIndex((item) => item.id === project.id) + 1) %
        projects.length
    ];
  return (
    <div id="top" className="page-shell">
      <Header name={profile.name} />
      <main id="main">
        <div className="project-intro">
          <Link className="back-link" href="/#work">{t("allWorkBack")}</Link>
          <div className="project-title-row">
            <h1>{project.title}</h1>
            <p>{project.summary}</p>
          </div>
          <div className="project-meta">
            <span>{t(categoryMessage(project.category))}</span>
            <span>{project.year}</span>
            {project.demo && <span>{t("demoNotice")}</span>}
          </div>
        </div>
        <ProjectGallery images={project.images} title={project.title} />
        <section className="project-story">
          <h2>{t("aboutProject")}</h2>
          <div>
            <p className="preserve-lines">{project.description}</p>
            <dl>
              {project.role && (
                <div>
                  <dt>{t("role")}</dt>
                  <dd>{project.role}</dd>
                </div>
              )}
              {project.tools && (
                <div>
                  <dt>{t("tools")}</dt>
                  <dd>{project.tools}</dd>
                </div>
              )}
            </dl>
          </div>
        </section>
        {next && next.id !== project.id && (
          <Link className="next-project" href={`/work/${next.slug}`}>
            <span>{t("nextProject")}</span>
            <h2>
              {next.title} <span aria-hidden="true">↗</span>
            </h2>
          </Link>
        )}
      </main>
      <Footer profile={profile} />
    </div>
  );
}
