import { useEffect } from "react";
import { useController } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { Link, Redirect } from "wouter";
import { AUTH_CODE_PURPOSE } from "@shared/constants/authCode.const";
import { ErrorKey } from "@shared/constants/errorKeys.const";
import { verifyEmailSchema, type VerifyEmailInput } from "@shared/validation/auth.schema";
import { CLIENT_ROUTE } from "../../../app/clientRoutes.const";
import { SubmitButton } from "../../../components/form/SubmitButton";
import { useApiForm } from "../../../components/form/useApiForm";
import { Alert } from "../../../components/ui/Alert";
import { TEXT_LINK_STYLE } from "../../../components/ui/buttonStyles";
import { PageCard } from "../../../components/ui/PageCard";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { verifyEmail } from "../auth.api";
import { CodeField } from "../components/CodeField";
import { ResendCode } from "../components/ResendCode";
import { SentTo } from "../components/SentTo";
import { usePendingVerification, type PendingVerification } from "../PendingVerificationContext";
import { VERIFICATION_INTERRUPTED } from "../signInState";
import { useSetCurrentUser } from "../useCurrentUser";

export function VerifyEmailPage() {
  const { pending, markCodeSent } = usePendingVerification();
  if (!pending) return <Redirect to={CLIENT_ROUTE.SIGN_IN} replace state={VERIFICATION_INTERRUPTED} />;
  return <VerifyEmailForm {...pending} onResent={markCodeSent} />;
}

interface VerifyEmailFormProps extends PendingVerification {
  onResent: () => void;
}

function VerifyEmailForm({ email, password, codeSentAt, onResent }: VerifyEmailFormProps) {
  const { t } = useTranslation(I18N_NAMESPACE.AUTH);
  const setCurrentUser = useSetCurrentUser();
  const { form, submit, errorOf, isPending, alertMessage } = useApiForm<VerifyEmailInput, VerifyEmailInput>({
    schema: verifyEmailSchema,
    defaultValues: { email, password, code: "" },
    // Ispravan kod odmah prijavljuje osobu; GuestRoute je vodi na početnu.
    onSubmit: async (values) => setCurrentUser(await verifyEmail(values)),
    fieldByErrorKey: {
      [ErrorKey.AUTH.CODE_INVALID]: "code",
      [ErrorKey.AUTH.CODE_ATTEMPTS_EXCEEDED]: "code",
    },
  });
  const { control, setFocus, resetField } = form;
  const { field: code } = useController({ control, name: "code" });

  useEffect(() => setFocus("code"), [setFocus]);

  function handleResent(): void {
    // Novi kod poništava stari.
    resetField("code");
    setFocus("code");
    onResent();
  }

  return (
    <PageCard title={t("verify.title")} width="form">
      <SentTo message={codeSentAt === null ? "verify.enterLatest" : "verify.sentTo"} email={email} />
      <Alert tone="error">{alertMessage}</Alert>
      <form noValidate onSubmit={submit}>
        <CodeField purpose={AUTH_CODE_PURPOSE.EMAIL_VERIFICATION} field={code} error={errorOf("code")} />
        <SubmitButton isPending={isPending}>{t("verify.submit")}</SubmitButton>
      </form>
      <ResendCode email={email} codeSentAt={codeSentAt} onResent={handleResent} />
      <Link href={CLIENT_ROUTE.REGISTER} className={TEXT_LINK_STYLE}>
        {t("verify.changeEmail")}
      </Link>
    </PageCard>
  );
}
