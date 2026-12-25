import { useTranslation } from "react-i18next";
import type { GrantType } from "@shared/constants/bank.const";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { GRANT_FILL_STYLE } from "../../../components/ui/grantStyles";

/** Vrsta granta s kockicom u njegovoj boji. */
export function GrantTypeLabel({ grantType }: { grantType: GrantType }) {
  const { t } = useTranslation(I18N_NAMESPACE.CALLS);
  return (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
      <span aria-hidden="true" className={`size-2.5 rounded-xs ${GRANT_FILL_STYLE[grantType]}`} />
      {t(`grantType.${grantType}`)}
    </span>
  );
}
