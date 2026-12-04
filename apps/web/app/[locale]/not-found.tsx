import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
export default function NotFound() {
  const t = useTranslations();
  return (
    <main id="main" className="fallback-page">
      <span>404</span>
      <h1>{t("notFoundTitle")}<br />{t("notFoundEnd")}</h1>
      <p>{t("projectMissing")}</p>
      <Link className="primary-button" href="/">{t("backToWork")}</Link>
    </main>
  );
}
