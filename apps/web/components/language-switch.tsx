"use client";
import { useLocale, useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
export function LanguageSwitch() {
  const pathname = usePathname();
  const locale = useLocale();
  const t = useTranslations();
  return <div className="language-switch" role="group" aria-label={t("language")}>
    {routing.locales.map((language) => {
      const label = language === "en" ? "English" : "Русский";
      return language === locale
        ? <span key={language} lang={language} aria-current="true" aria-label={label}>{language.toUpperCase()}</span>
        : <Link key={language} href={pathname} locale={language} lang={language} aria-label={label}>{language.toUpperCase()}</Link>;
    })}
  </div>;
}
