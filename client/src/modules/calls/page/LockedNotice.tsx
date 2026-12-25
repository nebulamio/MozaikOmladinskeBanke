import { useTranslation } from "react-i18next";
import { Link } from "wouter";
import { ACTION, SCREEN } from "@shared/access/catalog";
import { SCREEN_ROUTE } from "../../../app/clientRoutes.const";
import { BUTTON_STYLE } from "../../../components/ui/buttonStyles";
import { LockIcon } from "../../../components/ui/icons";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { useCan } from "../../access/useMyAccess";

/** U uređivanju stoji iznad dijela koji dolazi iz poziva: tu se ne mijenja, nego u administraciji poziva. */
export function LockedNotice() {
  const { t } = useTranslation(I18N_NAMESPACE.CALL_PAGE);
  const canEditCall = useCan(ACTION.CALLS_EDIT);
  return (
    <div className="mb-5 flex min-h-touch flex-wrap items-center gap-2 rounded-field bg-card py-1.5 pr-2 pl-3.5 text-sm font-semibold text-ink">
      <LockIcon className="size-4.5 shrink-0" />
      <p className="mr-auto">{t("locked.text")}</p>
      {canEditCall && (
        <Link href={SCREEN_ROUTE[SCREEN.CALLS]} className={`${BUTTON_STYLE.secondary} text-sm`}>
          {t("locked.edit")}
        </Link>
      )}
    </div>
  );
}
