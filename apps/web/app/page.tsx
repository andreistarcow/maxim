import { getPortfolio } from "@/lib/server";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { SectionMotion } from "@/components/section-motion";
import { WorkGrid } from "@/components/work-grid";
export const dynamic = "force-dynamic";
export default async function Home() {
  const { projects, profile } = await getPortfolio();
  return (
    <div id="top" className="page-shell">
      <Header name={profile.name} />
      <SectionMotion />
      <main id="main">
        <section className="hero" aria-labelledby="hero-heading">
          <div className="hero-topline">
            <p>{profile.intro}</p>
          </div>
          <h1 id="hero-heading">{profile.headline}</h1>
          <div className="hero-bottom">
            <span>Identity. Dimension. Digital.</span>
            <a className="hero-action" href="#work">
              Explore the work <span aria-hidden="true">↓</span>
            </a>
          </div>
        </section>
        <WorkGrid projects={projects} />
        <section id="about" className="about-section">
          <h2 data-reveal>
            A curious mind.
            <br />A visual one.
          </h2>
          <div>
            <p data-reveal>{profile.about}</p>
            <div className="about-disciplines">
              <span>Visual identity</span>
              <span>3D & art direction</span>
              <span>Pixel art</span>
              <span>Digital design</span>
            </div>
            {profile.email && (
              <a className="text-link" href={`mailto:${profile.email}`}>
                Get in touch ↗
              </a>
            )}
          </div>
        </section>
      </main>
      <Footer profile={profile} />
    </div>
  );
}
