import { sitePath } from "@/lib/site-path";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getPortfolio, getProject } from "@/lib/server";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { ProjectGallery } from "@/components/project-gallery";
export const dynamic = "force-dynamic";
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const project = await getProject((await params).slug);
  if (!project) return { title: "Project not found" };
  return {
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
  const project = await getProject((await params).slug);
  if (!project) notFound();
  const { profile, projects } = await getPortfolio();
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
          <Link className="back-link" href="/#work">
            ← All work
          </Link>
          <div className="project-title-row">
            <h1>{project.title}</h1>
            <p>{project.summary}</p>
          </div>
          <div className="project-meta">
            <span>{project.category}</span>
            <span>{project.year}</span>
            {project.demo && <span>Demo project · replace with your work</span>}
          </div>
        </div>
        <ProjectGallery images={project.images} title={project.title} />
        <section className="project-story">
          <h2>About the project</h2>
          <div>
            <p className="preserve-lines">{project.description}</p>
            <dl>
              {project.role && (
                <div>
                  <dt>Role</dt>
                  <dd>{project.role}</dd>
                </div>
              )}
              {project.tools && (
                <div>
                  <dt>Tools</dt>
                  <dd>{project.tools}</dd>
                </div>
              )}
            </dl>
          </div>
        </section>
        {next && next.id !== project.id && (
          <Link className="next-project" href={`/work/${next.slug}`}>
            <span>Next project</span>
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
