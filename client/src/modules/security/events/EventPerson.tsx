import { useTranslation } from "react-i18next";
import type { SecurityEventListItem } from "@shared/api/securityContract";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { PersonCell } from "../../access/PersonCell";

/** Osoba s računom, ili samo email iz pokušaja kad računa nema. */
export function EventPerson({ event }: { event: SecurityEventListItem }) {
  const { t } = useTranslation(I18N_NAMESPACE.SECURITY);
  if (event.person) return <PersonCell person={event.person} />;
  return <span className="wrap-anywhere">{event.metadata.email ?? t("noPerson")}</span>;
}
