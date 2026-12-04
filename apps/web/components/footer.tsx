import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import type { Profile } from "@/lib/types";
export function Footer({ profile }: { profile: Profile }) {
  const t = useTranslations();
  return (
    <footer id="contact" className="contact-section">
      <div className="contact-top">
        <h2 data-reveal>{t("contactHeading")}<br />{t("contactHeadingEnd")}</h2>
        <div className="contact-copy" data-reveal>
          <p>{t("contactIntro")}</p>
          {profile.email ? (
            <a className="contact-link" href={`mailto:${profile.email}`}>{t("contactAction")}<span aria-hidden="true">↗</span>
            </a>
          ) : (
            <p className="contact-pending">{t("contactPending")}</p>
          )}
          {profile.availability && (
            <p className="availability">{profile.availability}</p>
          )}
        </div>
      </div>
      <div className="footer-bottom">
        <span>
          © {new Date().getFullYear()} {profile.name}
        </span>
        <div>
          {profile.behance && (
            <a href={profile.behance} target="_blank" rel="noreferrer">
              Behance ↗
            </a>
          )}
          {profile.dribbble && (
            <a href={profile.dribbble} target="_blank" rel="noreferrer">
              Dribbble ↗
            </a>
          )}
          <Link href="/admin">{t("studioLogin")}</Link>
          <a href="#top">{t("backToTop")}</a>
        </div>
      </div>
    </footer>
  );
}
