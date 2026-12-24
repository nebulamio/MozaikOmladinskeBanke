import { useTranslation } from "react-i18next";
import type { ScreenKey } from "@shared/access/catalog";
import { I18N_NAMESPACE } from "../../i18n/namespaces";
import { findScreenPlace } from "./screenPlace";

/** Naziv ekrana i njegovo mjesto u meniju, npr. „Administracija · Uloge i prava“. */
export function useScreenTexts(screen: ScreenKey): { title: string; breadcrumb: string } {
  const { t } = useTranslation(I18N_NAMESPACE.ACCESS);
  const place = findScreenPlace(screen);
  const parts = place ? [t(`module.${place.module}`), ...(place.group ? [t(`group.${place.group}`)] : [])] : [];
  return { title: t(`screen.${screen}`), breadcrumb: parts.join(" · ") };
}
