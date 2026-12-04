import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { routing } from "@/i18n/routing";
import type { Metadata } from "next";
import { brandLogoUrl } from "@/components/brand-logo";
import "@fontsource-variable/hanken-grotesk";
import "../globals.css";
export async function generateMetadata({params}: {params: Promise<{locale: string}>}): Promise<Metadata> {
  const {locale} = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  const t = await getTranslations({locale});
  return {
    metadataBase: new URL(process.env.APP_ORIGIN || "http://localhost:3000"),
    title: {default: t("siteTitle"), template: "%s — " + t("designerName")},
    description: t("siteDescription"),
    icons: {
      icon: { url: brandLogoUrl, type: "image/png", sizes: "512x512" },
      apple: { url: brandLogoUrl, sizes: "512x512" },
    },
  };
}
export default async function RootLayout({children, params}: Readonly<{children: React.ReactNode; params: Promise<{locale: string}>}>) {
  const {locale} = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const t = await getTranslations();
  return (
    <html lang={locale}>
      <body>
        <a className="skip-link" href="#main">
          {t("skipToContent")}
        </a>
        <NextIntlClientProvider>{children}</NextIntlClientProvider>
      </body>
    </html>
  );
}
