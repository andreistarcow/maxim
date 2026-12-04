import { LanguageSwitch } from "./language-switch";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
export function Header({ name = "Maxim Presnov" }: { name?: string }) {
  const t = useTranslations();
  return (
    <header className="site-header">
      <Link className="wordmark" href="/" aria-label={t("homeLabel", {name})}>
        <span className="monogram" aria-hidden="true">
          mp
        </span>
        <span>
          {name}
          <span className="header-role">{t("designerRole")}</span>
        </span>
      </Link>
      <nav aria-label={t("mainNavigation")}>
        <Link href="/#work">{t("work")}</Link>
        <Link href="/#about">{t("about")}</Link>
        <Link className="contact-nav" href="/#contact">{t("contact")}<span aria-hidden="true">↗</span>
        </Link>
      <LanguageSwitch />
      </nav>
    </header>
  );
}
