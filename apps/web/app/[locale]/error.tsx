"use client";
import { useTranslations } from "next-intl";
export default function ErrorPage({ reset }: { reset: () => void }) {
  const t = useTranslations();
  return (
    <main id="main" className="fallback-page">
      <h1>{t("errorHeading")}</h1>
      <p>{t("errorDescription")}</p>
      <button className="primary-button" onClick={reset}>{t("tryAgain")}</button>
    </main>
  );
}
