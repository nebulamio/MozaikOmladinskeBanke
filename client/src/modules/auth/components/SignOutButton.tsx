import { useTranslation } from "react-i18next";
import { getApiErrorMessage } from "../../../api/getApiErrorMessage";
import { useSingleMutation } from "../../../api/useSingleMutation";
import { Alert } from "../../../components/ui/Alert";
import { BUTTON_STYLE } from "../../../components/ui/buttonStyles";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { signOut } from "../auth.api";
import { useSetCurrentUser } from "../useCurrentUser";

export function SignOutButton() {
  const { t } = useTranslation(I18N_NAMESPACE.AUTH);
  const setCurrentUser = useSetCurrentUser();
  const { run, isPending, error } = useSingleMutation(signOut, () => setCurrentUser(null));

  return (
    <>
      <Alert tone="error">{error && getApiErrorMessage(error)}</Alert>
      <button type="button" aria-disabled={isPending} onClick={run} className={`${BUTTON_STYLE.secondary} w-full`}>
        {t("signedIn.signOut")}
      </button>
    </>
  );
}
