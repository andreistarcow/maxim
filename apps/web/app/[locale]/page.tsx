import { getLocale } from "next-intl/server";
import { localizedProfile, localizedProject, localizedSectionTitle } from "@/lib/localized-content";
import { pageAlternates } from "@/i18n/alternates";
import { getTranslations } from "next-intl/server";
import { getPortfolio } from "@/lib/server";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { SectionMotion } from "@/components/section-motion";
import { WorkGrid } from "@/components/work-grid";
import { WorkSections } from "@/components/work-sections";
export function generateMetadata() { return {alternates: pageAlternates("/")}; }
export const dynamic = "force-dynamic";
export default async function Home() {
  const t = await getTranslations();
  const [portfolio, locale] = await Promise.all([getPortfolio(), getLocale()]);
  const profile = localizedProfile(portfolio.profile, locale);
  const projects = portfolio.projects.map(project => localizedProject(project, locale));
  const sectionLinks = portfolio.sections.map(section => ({ id: section.id, title: localizedSectionTitle(section, locale) }));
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
            <span>{t("identityLine")}</span>
            <a className="hero-action" href="#work">{t("exploreWork")}<span aria-hidden="true">↓</span>
            </a>
          </div>
        </section>
        <WorkGrid projects={projects} sections={sectionLinks} />
        <WorkSections sections={portfolio.sections} projects={projects} />
        <section id="about" className="about-section">
          <h2 data-reveal>{t("aboutHeading")}<br />{t("aboutHeadingEnd")}</h2>
          <div>
            <p data-reveal>{profile.about}</p>
            <div className="about-disciplines">
              <span>{t("visualIdentity")}</span>
              <span>{t("threeD")}</span>
              <span>{t("pixelArt")}</span>
              <span>{t("digitalDesign")}</span>
            </div>
            <a className="text-link" href="#contact">{t("getInTouch")}</a>
          </div>
        </section>
      </main>
      <Footer profile={profile} />
    </div>
  );
}
