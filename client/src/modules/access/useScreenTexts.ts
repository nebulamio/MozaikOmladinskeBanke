import { useTranslation } from "react-i18next";
import { ACCESS_CATALOG, type ScreenKey } from "@shared/access/catalog";
import { I18N_NAMESPACE } from "../../i18n/namespaces";

const PLACES = ACCESS_CATALOG.flatMap(({ module, screens }) => screens.map((entry) => ({ ...entry, module })));

/** Naziv ekrana i njegovo mjesto u meniju, npr. „Administracija · Uloge i prava“. */
export function useScreenTexts(screen: ScreenKey): { title: string; breadcrumb: string } {
  const { t } = useTranslation(I18N_NAMESPACE.ACCESS);
  const place = PLACES.find((entry) => entry.screen === screen);
  const parts = place ? [t(`module.${place.module}`), ...(place.group ? [t(`group.${place.group}`)] : [])] : [];
  return { title: t(`screen.${screen}`), breadcrumb: parts.join(" · ") };
}
