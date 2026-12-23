import { useMutation } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { Redirect } from "wouter";
import type { CurrentUser } from "@shared/api/authContract";
import { APP_NAME } from "@shared/constants/app.const";
import { getApiErrorMessage } from "../../api/getApiErrorMessage";
import { CLIENT_ROUTE } from "../../app/clientRoutes.const";
import { Alert } from "../../components/ui/Alert";
import { BUTTON_STYLE } from "../../components/ui/buttonStyles";
import { LoadingState } from "../../components/ui/LoadingState";
import { PageCard } from "../../components/ui/PageCard";
import { I18N_NAMESPACE } from "../../i18n/namespaces";
import { signOut } from "../auth/auth.api";
import { useCurrentUser, useSetCurrentUser } from "../auth/useCurrentUser";

/** Početna: prijavljena osoba vidi svoj račun (shell dolazi u koraku 5), ostali idu na prijavu. */
export function HomePage() {
  const { t } = useTranslation();
  const { data: user, isPending, error, refetch } = useCurrentUser();

  if (isPending) return <LoadingState />;
  if (user) return <SignedInCard user={user} />;
  if (user === null) return <Redirect to={CLIENT_ROUTE.SIGN_IN} replace />;
  return (
    <PageCard title={APP_NAME} width="form">
      <Alert tone="error">{getApiErrorMessage(error)}</Alert>
      <button type="button" onClick={() => void refetch()} className={`${BUTTON_STYLE.outline} w-full`}>
        {t("error.retry")}
      </button>
    </PageCard>
  );
}

function SignedInCard({ user }: { user: CurrentUser }) {
  const { t } = useTranslation(I18N_NAMESPACE.AUTH);
  const setCurrentUser = useSetCurrentUser();
  const leave = useMutation({ mutationFn: signOut, onSuccess: () => setCurrentUser(null) });

  return (
    <PageCard title={`${user.firstName} ${user.lastName}`} width="form">
      <Alert tone="error">{leave.isError && getApiErrorMessage(leave.error)}</Alert>
      <button
        type="button"
        disabled={leave.isPending}
        onClick={() => leave.mutate()}
        className={`${BUTTON_STYLE.outline} w-full`}
      >
        {t("signedIn.signOut")}
      </button>
    </PageCard>
  );
}
