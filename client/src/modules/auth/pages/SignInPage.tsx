import { useTranslation } from "react-i18next";
import { Link, useLocation } from "wouter";
import { useHistoryState } from "wouter/use-browser-location";
import { ErrorKey } from "@shared/constants/errorKeys.const";
import { emailOnlySchema, loginSchema, type LoginInput } from "@shared/validation/auth.schema";
import { hasErrorKey } from "../../../api/apiError";
import { CLIENT_ROUTE } from "../../../app/clientRoutes.const";
import { Field } from "../../../components/form/Field";
import { PasswordInput } from "../../../components/form/PasswordInput";
import { SubmitButton } from "../../../components/form/SubmitButton";
import { useApiForm } from "../../../components/form/useApiForm";
import { Alert, PageNotice } from "../../../components/ui/Alert";
import { TEXT_LINK_STYLE } from "../../../components/ui/buttonStyles";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { signIn } from "../auth.api";
import { AuthPage } from "../components/AuthPage";
import { AuthSwitch } from "../components/AuthSwitch";
import { EmailField } from "../components/EmailField";
import { usePendingVerification } from "../PendingVerificationContext";
import { isVerificationInterrupted } from "../signInState";
import { useSetCurrentUser } from "../useCurrentUser";
import { useReturnAfterSignIn } from "../useReturnAfterSignIn";

export function SignInPage() {
  const { t } = useTranslation(I18N_NAMESPACE.AUTH);
  const [, navigate] = useLocation();
  const historyState: unknown = useHistoryState();
  const { keepReturn } = useReturnAfterSignIn();
  const setCurrentUser = useSetCurrentUser();
  const { startVerification } = usePendingVerification();

  async function handleSignIn(values: LoginInput): Promise<void> {
    try {
      // GuestRoute prijavljenu osobu sam vodi dalje.
      await setCurrentUser(await signIn(values));
    } catch (error) {
      if (!hasErrorKey(error, ErrorKey.AUTH.EMAIL_NOT_VERIFIED)) throw error;
      startVerification({ ...values, codeSentAt: null });
      navigate(keepReturn(CLIENT_ROUTE.VERIFY_EMAIL));
    }
  }

  const { form, submit, errorOf, isPending, alertMessage } = useApiForm<LoginInput, LoginInput>({
    schema: loginSchema,
    // Email stiže sa stranice koja je već utvrdila da pripada računu.
    defaultValues: { email: emailOnlySchema.safeParse(historyState).data?.email ?? "", password: "" },
    onSubmit: handleSignIn,
  });

  return (
    <AuthPage title={t("signIn.title")} width="form" top={<AuthSwitch current={CLIENT_ROUTE.SIGN_IN} />}>
      {isVerificationInterrupted(historyState) && (
        <PageNotice tone="info">{t("signIn.verificationInterrupted")}</PageNotice>
      )}
      <Alert tone="error">{alertMessage}</Alert>
      <form noValidate onSubmit={submit}>
        <div className="grid gap-3.5">
          <EmailField registration={form.register("email")} error={errorOf("email")} />
          <Field label={t("field.password")} error={errorOf("password")}>
            {(field) => <PasswordInput {...field} autoComplete="current-password" {...form.register("password")} />}
          </Field>
        </div>
        <div className="mt-1 flex justify-end">
          <Link href={keepReturn(CLIENT_ROUTE.FORGOT_PASSWORD)} className={TEXT_LINK_STYLE}>
            {t("signIn.forgot")}
          </Link>
        </div>
        <SubmitButton isPending={isPending}>{t("signIn.submit")}</SubmitButton>
      </form>
      <p className="mt-2 text-muted">
        {t("signIn.noAccount")}{" "}
        <Link href={keepReturn(CLIENT_ROUTE.REGISTER)} className={TEXT_LINK_STYLE}>
          {t("signIn.register")}
        </Link>
      </p>
    </AuthPage>
  );
}
