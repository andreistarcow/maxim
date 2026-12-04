import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import type { Profile } from "@/lib/types";
import { AuthorContacts } from "./author-contacts";

export function Footer({ profile }: { profile: Profile }) {
  const t = useTranslations();
  const email = profile.email || "presnov.maxim@gmail.com";

  return (
    <div className="contact-section">
      <section id="contact" className="contact-top" aria-labelledby="contact-title">
        <div data-reveal>
          <h2 id="contact-title">{t("contactHeading")}<br />{t("contactHeadingEnd")}</h2>
          {profile.availability && <p className="contact-availability">{profile.availability}</p>}
        </div>
        <AuthorContacts email={email} />
      </section>
      <footer className="site-footer">
        <AuthorContacts email={email} compact />
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} {profile.name}</span>
          <div>
            {profile.behance && <a href={profile.behance} target="_blank" rel="noreferrer">Behance ↗</a>}
            {profile.dribbble && <a href={profile.dribbble} target="_blank" rel="noreferrer">Dribbble ↗</a>}
            <Link href="/admin">{t("studioLogin")}</Link>
            <a href="#top">{t("backToTop")}</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
