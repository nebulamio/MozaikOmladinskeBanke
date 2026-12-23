import { useTranslation } from "react-i18next";
import { getApiErrorMessage } from "../../api/getApiErrorMessage";
import { Alert } from "./Alert";
import { BUTTON_STYLE } from "./buttonStyles";

/** Podaci se nisu učitali; nudi ponovni pokušaj. */
export function LoadError({ error, onRetry }: { error: unknown; onRetry: () => void }) {
  const { t } = useTranslation();
  return (
    <div className="mx-auto w-full max-w-form py-6 text-center">
      <Alert tone="error">{getApiErrorMessage(error)}</Alert>
      <button type="button" onClick={onRetry} className={BUTTON_STYLE.secondary}>
        {t("error.retry")}
      </button>
    </div>
  );
}
