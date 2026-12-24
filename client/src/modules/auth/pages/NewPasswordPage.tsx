import { useEffect, useState } from "react";
import { flushSync } from "react-dom";
import { useController, useWatch } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { Link, Redirect, useLocation } from "wouter";
import { useHistoryState } from "wouter/use-browser-location";
import { AUTH_CODE_PURPOSE } from "@shared/constants/authCode.const";
import { ErrorKey } from "@shared/constants/errorKeys.const";
import { emailOnlySchema, resetPasswordSchema, type ResetPasswordInput } from "@shared/validation/auth.schema";
import { CLIENT_ROUTE } from "../../../app/clientRoutes.const";
import { SubmitButton } from "../../../components/form/SubmitButton";
import { useApiForm } from "../../../components/form/useApiForm";
import { Alert, PageNotice } from "../../../components/ui/Alert";
import { BUTTON_STYLE, TEXT_LINK_STYLE } from "../../../components/ui/buttonStyles";
import { PageCard } from "../../../components/ui/PageCard";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { resetPassword } from "../auth.api";
import { CodeField } from "../components/CodeField";
import { NewPasswordFields } from "../components/NewPasswordFields";
import { SentTo } from "../components/SentTo";

export function NewPasswordPage() {
  const historyState: unknown = useHistoryState();
  const [, navigate] = useLocation();
  const [isDone, setIsDone] = useState(false);
  const requested = emailOnlySchema.safeParse(historyState);

  if (isDone) return <PasswordChanged />;
  if (!requested.success) return <Redirect to={CLIENT_ROUTE.FORGOT_PASSWORD} replace />;
  function finish(): void {
    // Upis mora završiti prije promjene historije: bez emaila u njoj bi ovaj ekran vratio osobu nazad.
    flushSync(() => setIsDone(true));
    // Bez emaila u historiji osvježavanje ne vraća formu s iskorištenim kodom.
    navigate(CLIENT_ROUTE.NEW_PASSWORD, { replace: true, state: null });
  }

  return <NewPasswordForm email={requested.data.email} onDone={finish} />;
}

function NewPasswordForm({ email, onDone }: { email: string; onDone: () => void }) {
  const { t } = useTranslation(I18N_NAMESPACE.AUTH);
  const { form, submit, errorOf, isPending, alertMessage } = useApiForm<ResetPasswordInput, ResetPasswordInput>({
    schema: resetPasswordSchema,
    defaultValues: { email, code: "", password: "", passwordConfirmation: "" },
    onSubmit: async (values) => {
      await resetPassword(values);
      onDone();
    },
    fieldByErrorKey: { [ErrorKey.AUTH.CODE_INVALID]: "code" },
  });
  const { control, setFocus } = form;
  const { field: code } = useController({ control, name: "code" });
  const password = useWatch({ control, name: "password" });

  useEffect(() => setFocus("code"), [setFocus]);

  return (
    <PageCard title={t("reset.title")} width="form">
      <SentTo message="reset.sentTo" email={email} />
      <Alert tone="error">{alertMessage}</Alert>
      <form noValidate onSubmit={submit}>
        <div className="grid gap-3.5">
          <CodeField purpose={AUTH_CODE_PURPOSE.PASSWORD_RESET} field={code} error={errorOf("code")} />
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
      <div className="mt-3 flex flex-wrap items-center justify-between gap-x-3 text-muted">
        <span>{t("reset.notReceived")}</span>
        <Link href={CLIENT_ROUTE.FORGOT_PASSWORD} state={{ email }} className={TEXT_LINK_STYLE}>
          {t("reset.requestNew")}
        </Link>
      </div>
    </PageCard>
  );
}

export function PasswordChanged() {
  const { t } = useTranslation(I18N_NAMESPACE.AUTH);
  return (
    <PageCard title={t("reset.doneTitle")} width="form">
      <PageNotice tone="success">{t("reset.doneText")}</PageNotice>
      <Link href={CLIENT_ROUTE.SIGN_IN} className={`${BUTTON_STYLE.primary} w-full`}>
        {t("reset.signIn")}
      </Link>
    </PageCard>
  );
}
