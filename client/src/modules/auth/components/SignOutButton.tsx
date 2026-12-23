import { useTranslation } from "react-i18next";
import { getApiErrorMessage } from "../../../api/getApiErrorMessage";
import { useSingleMutation } from "../../../api/useSingleMutation";
import { BUTTON_STYLE } from "../../../components/ui/buttonStyles";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { signOut } from "../auth.api";
import { useSetCurrentUser } from "../useCurrentUser";

export function SignOutButton() {
  const { t } = useTranslation(I18N_NAMESPACE.AUTH);
  const setCurrentUser = useSetCurrentUser();
  const { run, isPending, error } = useSingleMutation(signOut, () => setCurrentUser(null));

  return (
    <div className="relative shrink-0">
      <button type="button" aria-disabled={isPending} onClick={run} className={BUTTON_STYLE.outline}>
        {t("signedIn.signOut")}
      </button>
      <div role="alert">
        {error && (
          <p className="absolute top-full right-0 mt-2 w-64 rounded-field border border-line bg-danger-soft px-3 py-2 font-medium text-danger shadow-sm">
            {getApiErrorMessage(error)}
          </p>
        )}
      </div>
    </div>
  );
}
