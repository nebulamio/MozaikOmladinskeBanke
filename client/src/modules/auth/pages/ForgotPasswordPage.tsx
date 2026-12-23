import { useTranslation } from "react-i18next";
import { Link, useLocation } from "wouter";
import type { z } from "zod";
import { emailOnlySchema } from "@shared/validation/auth.schema";
import { CLIENT_ROUTE } from "../../../app/clientRoutes.const";
import { SubmitButton } from "../../../components/form/SubmitButton";
import { useApiForm } from "../../../components/form/useApiForm";
import { Alert } from "../../../components/ui/Alert";
import { TEXT_LINK_STYLE } from "../../../components/ui/buttonStyles";
import { PageCard } from "../../../components/ui/PageCard";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { requestPasswordReset } from "../auth.api";
import { EmailField } from "../components/EmailField";

type EmailOnlyInput = z.infer<typeof emailOnlySchema>;

export function ForgotPasswordPage() {
  const { t } = useTranslation(I18N_NAMESPACE.AUTH);
  const [, navigate] = useLocation();
  const { form, submit, errorOf, isPending, alertMessage } = useApiForm<EmailOnlyInput, EmailOnlyInput>({
    schema: emailOnlySchema,
    defaultValues: { email: "" },
    onSubmit: async ({ email }) => {
      await requestPasswordReset(email);
      // Email ide kroz historiju browsera, ne kroz URL, da preživi osvježavanje stranice.
      navigate(CLIENT_ROUTE.NEW_PASSWORD, { state: { email } satisfies EmailOnlyInput });
    },
  });

  return (
    <PageCard title={t("forgot.title")} width="form">
      <Alert tone="error">{alertMessage}</Alert>
      <form noValidate onSubmit={submit}>
        <EmailField registration={form.register("email")} error={errorOf("email")} />
        <SubmitButton isPending={isPending}>{t("forgot.submit")}</SubmitButton>
      </form>
      <p className="mt-2 text-center">
        <Link href={CLIENT_ROUTE.SIGN_IN} className={TEXT_LINK_STYLE}>
          {t("forgot.back")}
        </Link>
      </p>
    </PageCard>
  );
}
