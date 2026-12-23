import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import type { LandingContent } from "@shared/validation/pageContent.schema";
import { EMPTY_PAGE_SEO } from "@shared/validation/pageSeo.schema";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";

/** Tekst landing stranice dok je niko nije sačuvao. */
export function useDefaultLandingContent(): LandingContent {
  const { t } = useTranslation(I18N_NAMESPACE.PUBLIC_PAGES);
  return useMemo(() => ({ ...t("landing", { returnObjects: true }), seo: EMPTY_PAGE_SEO }), [t]);
}
