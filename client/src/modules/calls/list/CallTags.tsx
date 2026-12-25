import { useTranslation } from "react-i18next";
import type { GrantType } from "@shared/constants/bank.const";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { GRANT_TAG_STYLE } from "../../../components/ui/grantStyles";

const CLOSED_STYLE = "bg-divider text-muted";

interface CallTagsProps {
  grantType: GrantType;
  year: number;
  /** Zatvoren poziv nema boju granta. */
  isClosed?: boolean;
}

/** Vrsta granta i godina poziva. */
export function CallTags({ grantType, year, isClosed = false }: CallTagsProps) {
  const { t } = useTranslation(I18N_NAMESPACE.CALL_LIST);
  return (
    <p className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-hint font-semibold">
      <span className={`rounded-chip px-2.5 py-0.5 ${isClosed ? CLOSED_STYLE : GRANT_TAG_STYLE[grantType]}`}>
        {t(`grantType.${grantType}`)}
      </span>
      <span>{year}</span>
    </p>
  );
}
