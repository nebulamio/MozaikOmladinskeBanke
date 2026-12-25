import { useEffect, useState } from "react";
import { useWatch } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "wouter";
import { ErrorKey } from "@shared/constants/errorKeys.const";
import { resetPasswordByLinkSchema, type ResetPasswordByLinkInput } from "@shared/validation/auth.schema";
import { hasErrorKey } from "../../../api/apiError";
import { getApiErrorMessage } from "../../../api/getApiErrorMessage";
import { queryKeys } from "../../../api/queryKeys";
import { CLIENT_ROUTE } from "../../../app/clientRoutes.const";
import { SubmitButton } from "../../../components/form/SubmitButton";
import { useApiForm } from "../../../components/form/useApiForm";
import { Alert, PageNotice } from "../../../components/ui/Alert";
import { TEXT_LINK_STYLE } from "../../../components/ui/buttonStyles";
import { LoadError } from "../../../components/ui/LoadError";
import { LoadingState } from "../../../components/ui/LoadingState";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { checkResetLink, resetPasswordByLink } from "../auth.api";
import { AuthPage } from "../components/AuthPage";
import { NewPasswordFields } from "../components/NewPasswordFields";
import { useCurrentUser } from "../useCurrentUser";
import { PasswordChanged } from "./NewPasswordPage";

/** Nova lozinka preko linka koji je osobi poslao system admin; link se provjerava prije unosa lozinke. */
export function LinkPasswordPage({ token }: { token: string }) {
  const { t } = useTranslation(I18N_NAMESPACE.AUTH);
  const { isPending, error, refetch } = useQuery({
    queryKey: queryKeys.auth.resetLink(token),
    queryFn: async () => {
      await checkResetLink(token);
      return true;
    },
    // Link se troši čuvanjem lozinke, pa bi ponovna provjera poslije toga javila da ne važi.
    staleTime: Infinity,
    // Nevažeći link ostaje nevažeći; povratak na tab ga ne provjerava ponovo.
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    gcTime: 0,
  });

  if (isPending) return <LoadingState />;
  if (hasErrorKey(error, ErrorKey.AUTH.RESET_LINK_INVALID)) {
    return (
      <AuthPage title={t("reset.title")} width="form">
        <PageNotice tone="error">{getApiErrorMessage(error)}</PageNotice>
        <RequestCodeLink />
      </AuthPage>
    );
  }
  if (error) return <LoadError error={error} onRetry={() => void refetch()} />;
  return <LinkPasswordForm token={token} />;
}

function LinkPasswordForm({ token }: { token: string }) {
  const { t } = useTranslation(I18N_NAMESPACE.AUTH);
  const queryClient = useQueryClient();
  const [isDone, setIsDone] = useState(false);
  const { form, submit, errorOf, isPending, alertMessage } = useApiForm<ResetPasswordByLinkInput, ResetPasswordByLinkInput>({
    schema: resetPasswordByLinkSchema,
    defaultValues: { token, password: "", passwordConfirmation: "" },
    onSubmit: async (values) => {
      await resetPasswordByLink(values);
      // Nova lozinka gasi sve prijave, pa i onu na ovom uređaju.
      await queryClient.invalidateQueries({ queryKey: queryKeys.auth.currentUser });
      setIsDone(true);
    },
  });
  const { control, setFocus } = form;
  const password = useWatch({ control, name: "password" });

  useEffect(() => setFocus("password"), [setFocus]);

  if (isDone) return <PasswordChanged />;
  return (
    <AuthPage title={t("reset.title")} width="form">
      {/* Token nema svoje polje, pa se njegova greška prikazuje ovdje. */}
      <Alert tone="error">{errorOf("token") ?? alertMessage}</Alert>
      <form noValidate onSubmit={submit}>
        <div className="grid gap-3.5">
          <NewPasswordFields
            label={t("field.newPassword")}
            password={password}
            passwordRegistration={form.register("password", { deps: ["passwordConfirmation"] })}
            passwordError={errorOf("password")}
            confirmationRegistration={form.register("passwordConfirmation")}
            confirmationError={errorOf("passwordConfirmation")}
          />
        </div>
        <SubmitButton isPending={isPending}>{t("reset.submit")}</SubmitButton>
      </form>
      <RequestCodeLink />
    </AuthPage>
  );
}

/** Kod traži samo osoba koja nije prijavljena; prijavljenu bi ta stranica vratila na početnu. */
function RequestCodeLink() {
  const { t } = useTranslation(I18N_NAMESPACE.AUTH);
  const { data: currentUser } = useCurrentUser();
  if (currentUser) return null;
  return (
    <div className="mt-3 flex flex-wrap items-center justify-between gap-x-3 text-muted">
      <span>{t("reset.linkExpired")}</span>
      <Link href={CLIENT_ROUTE.FORGOT_PASSWORD} className={TEXT_LINK_STYLE}>
        {t("reset.requestCode")}
      </Link>
    </div>
  );
}
