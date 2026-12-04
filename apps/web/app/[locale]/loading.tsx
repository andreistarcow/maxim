import { useTranslations } from "next-intl";
export default function Loading() {
  const t = useTranslations();
  return (
    <main id="main" className="fallback-page" aria-busy="true">
      <p>{t("loading")}</p>
    </main>
  );
}
