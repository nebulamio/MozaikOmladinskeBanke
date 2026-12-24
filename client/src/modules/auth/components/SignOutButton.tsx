import { useTranslation } from "react-i18next";
import { getApiErrorMessage } from "../../../api/getApiErrorMessage";
import { useSingleMutation } from "../../../api/useSingleMutation";
import { Alert } from "../../../components/ui/Alert";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { signOut } from "../auth.api";
import { useSetCurrentUser } from "../useCurrentUser";

export function SignOutButton() {
  const { t } = useTranslation(I18N_NAMESPACE.AUTH);
  const setCurrentUser = useSetCurrentUser();
  const { run, isPending, error } = useSingleMutation(signOut, () => setCurrentUser(null));

  return (
    <>
      <div className="px-4 has-[p]:pt-3">
        <Alert tone="error">{error && getApiErrorMessage(error)}</Alert>
      </div>
      <button type="button" aria-disabled={isPending} onClick={run} className="flex min-h-touch w-full items-center px-4 text-danger hover:bg-row aria-disabled:cursor-not-allowed aria-disabled:opacity-60">
        {t("signedIn.signOut")}
      </button>
    </>
  );
}
