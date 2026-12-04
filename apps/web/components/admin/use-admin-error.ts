"use client";
import { useLocale, useTranslations } from "next-intl";
import { useCallback } from "react";
import { ApiError } from "@/lib/api";

export function useAdminError() {
  const locale = useLocale();
  const t = useTranslations();
  return useCallback((error: unknown) => {
    if (!(error instanceof ApiError)) {
      return error instanceof Error && !(error instanceof TypeError) ? error.message : t("apiGeneric");
    }
    if (locale === "en") return error.message;
    switch (error.status) {
      case 400: return t("apiInvalid");
      case 401: return t(error.message === "Incorrect username or password." ? "apiLogin" : "apiSession");
      case 404: return t("apiMissing");
      case 409: return t("apiConflict");
      case 413: return t("apiTooLarge");
      case 429: return t("apiLimit");
      default: return t("apiGeneric");
    }
  }, [locale, t]);
}
