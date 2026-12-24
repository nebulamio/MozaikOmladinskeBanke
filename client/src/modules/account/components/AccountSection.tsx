import { useState } from "react";
import { useTranslation } from "react-i18next";
import { ErrorKey } from "@shared/constants/errorKeys.const";
import { BUTTON_STYLE } from "../../../components/ui/buttonStyles";
import { LoadError } from "../../../components/ui/LoadError";
import { LoadingState } from "../../../components/ui/LoadingState";
import { getErrorMessage } from "../../../i18n/errorMessage";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { useMyAccess } from "../../access/useMyAccess";
import { DeactivateDialog } from "./DeactivateDialog";

export function AccountSection() {
  const { t } = useTranslation(I18N_NAMESPACE.ACCOUNT);
  const { data: access, error, refetch } = useMyAccess();
  const [isConfirming, setIsConfirming] = useState(false);

  if (!access) return error ? <LoadError error={error} onRetry={() => void refetch()} /> : <LoadingState />;
  return (
    <>
      <h3 className="mb-1 font-semibold">{t("deactivate.title")}</h3>
      {access.isSystemAdmin ? (
        <p className="text-muted">{getErrorMessage(ErrorKey.ACCOUNT.SYSTEM_ADMIN_LOCKED)}</p>
      ) : (
        <>
          <p className="text-muted">{t("deactivate.text")}</p>
          <button type="button" onClick={() => setIsConfirming(true)} className={`${BUTTON_STYLE.dangerOutline} mt-4`}>
            {t("deactivate.action")}
          </button>
        </>
      )}
      {isConfirming && <DeactivateDialog onClose={() => setIsConfirming(false)} />}
    </>
  );
}
