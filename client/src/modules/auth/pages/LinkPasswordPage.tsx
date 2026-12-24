import { useEffect, useState } from "react";
import { useWatch } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { useQueryClient } from "@tanstack/react-query";
import { Link } from "wouter";
import { resetPasswordByLinkSchema, type ResetPasswordByLinkInput } from "@shared/validation/auth.schema";
import { queryKeys } from "../../../api/queryKeys";
import { CLIENT_ROUTE } from "../../../app/clientRoutes.const";
import { SubmitButton } from "../../../components/form/SubmitButton";
import { useApiForm } from "../../../components/form/useApiForm";
import { Alert } from "../../../components/ui/Alert";
import { TEXT_LINK_STYLE } from "../../../components/ui/buttonStyles";
import { PageCard } from "../../../components/ui/PageCard";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { resetPasswordByLink } from "../auth.api";
import { NewPasswordFields } from "../components/NewPasswordFields";
import { useCurrentUser } from "../useCurrentUser";
import { PasswordChanged } from "./NewPasswordPage";

/** Nova lozinka preko linka koji je osobi poslao system admin. */
export function LinkPasswordPage({ token }: { token: string }) {
  const { t } = useTranslation(I18N_NAMESPACE.AUTH);
  const queryClient = useQueryClient();
  const { data: currentUser } = useCurrentUser();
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
    <PageCard title={t("reset.title")} width="form">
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
      {/* Kod traži samo osoba koja nije prijavljena; prijavljenu bi ta stranica vratila na početnu. */}
      {!currentUser && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-x-3 text-muted">
          <span>{t("reset.linkExpired")}</span>
          <Link href={CLIENT_ROUTE.FORGOT_PASSWORD} className={TEXT_LINK_STYLE}>
            {t("reset.requestCode")}
          </Link>
        </div>
      )}
    </PageCard>
  );
}
