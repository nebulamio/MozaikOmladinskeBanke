import { useTranslation } from "react-i18next";
import { Link, useLocation } from "wouter";
import { useHistoryState } from "wouter/use-browser-location";
import { emailOnlySchema, type EmailOnlyInput } from "@shared/validation/auth.schema";
import { CLIENT_ROUTE } from "../../../app/clientRoutes.const";
import { SubmitButton } from "../../../components/form/SubmitButton";
import { useApiForm } from "../../../components/form/useApiForm";
import { Alert } from "../../../components/ui/Alert";
import { TEXT_LINK_STYLE } from "../../../components/ui/buttonStyles";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { requestPasswordReset } from "../auth.api";
import { AuthPage } from "../components/AuthPage";
import { EmailField } from "../components/EmailField";
import { useReturnAfterSignIn } from "../useReturnAfterSignIn";

export function ForgotPasswordPage() {
  const { t } = useTranslation(I18N_NAMESPACE.AUTH);
  const [, navigate] = useLocation();
  const { keepReturn } = useReturnAfterSignIn();
  const previous = emailOnlySchema.safeParse(useHistoryState());
  const { form, submit, errorOf, isPending, alertMessage } = useApiForm<EmailOnlyInput, EmailOnlyInput>({
    schema: emailOnlySchema,
    // Email dolazi s ekrana za novu lozinku, kad osoba traži novi kod.
    defaultValues: { email: previous.data?.email ?? "" },
    onSubmit: async ({ email }) => {
      await requestPasswordReset(email);
      // Email ide kroz historiju browsera, ne kroz URL, da preživi osvježavanje stranice.
      navigate(CLIENT_ROUTE.NEW_PASSWORD, { state: { email } satisfies EmailOnlyInput });
    },
  });

  return (
    <AuthPage title={t("forgot.title")} width="form">
      <Alert tone="error">{alertMessage}</Alert>
      <form noValidate onSubmit={submit}>
        <EmailField registration={form.register("email")} error={errorOf("email")} />
        <SubmitButton isPending={isPending}>{t("forgot.submit")}</SubmitButton>
      </form>
      <p className="mt-2">
        <Link href={keepReturn(CLIENT_ROUTE.SIGN_IN)} className={TEXT_LINK_STYLE}>
          {t("forgot.back")}
        </Link>
      </p>
    </AuthPage>
  );
}
