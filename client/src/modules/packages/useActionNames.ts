import { useTranslation } from "react-i18next";
import { ACCESS_CATALOG, type ActionKey } from "@shared/access/catalog";
import { I18N_NAMESPACE } from "../../i18n/namespaces";

const SCREENS = ACCESS_CATALOG.flatMap(({ screens }) => screens);

/** Akcije kao tekst, npr. „Korisnici (Pregled), Paketi (Pregled, Uređivanje)“. */
export function useActionNames(): (actions: readonly ActionKey[]) => string {
  const { t } = useTranslation(I18N_NAMESPACE.ACCESS);
  return (actions) =>
    SCREENS.flatMap(({ screen, viewAction, otherActions }) => {
      const names = [viewAction, ...otherActions]
        .filter((action) => actions.includes(action))
        .map((action) => t(`action.${action}`));
      return names.length === 0 ? [] : [`${t(`screen.${screen}`)} (${names.join(", ")})`];
    }).join(", ");
}
