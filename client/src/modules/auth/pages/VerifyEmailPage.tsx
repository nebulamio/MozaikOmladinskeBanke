import { useEffect, useState } from "react";
import { useController } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { Link, Redirect } from "wouter";
import type { CurrentUser } from "@shared/api/authContract";
import { AUTH_CODE_PURPOSE } from "@shared/constants/authCode.const";
import { ErrorKey } from "@shared/constants/errorKeys.const";
import { verifyEmailSchema, type VerifyEmailInput } from "@shared/validation/auth.schema";
import { ApiError, hasErrorKey } from "../../../api/apiError";
import { CLIENT_ROUTE } from "../../../app/clientRoutes.const";
import { SubmitButton } from "../../../components/form/SubmitButton";
import { useApiForm } from "../../../components/form/useApiForm";
import { Alert } from "../../../components/ui/Alert";
import { TEXT_LINK_STYLE } from "../../../components/ui/buttonStyles";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { verifyEmail } from "../auth.api";
import { AuthPage } from "../components/AuthPage";
import { CodeField } from "../components/CodeField";
import { ResendCode } from "../components/ResendCode";
import { SentTo } from "../components/SentTo";
import { usePendingVerification, type PendingVerification } from "../PendingVerificationContext";
import { VERIFICATION_INTERRUPTED } from "../signInState";
import { useSetCurrentUser } from "../useCurrentUser";
import { useReturnAfterSignIn } from "../useReturnAfterSignIn";

export function VerifyEmailPage() {
  const { pending, markCodeSent } = usePendingVerification();
  const { keepReturn } = useReturnAfterSignIn();
  if (!pending) return <Redirect to={keepReturn(CLIENT_ROUTE.SIGN_IN)} replace state={VERIFICATION_INTERRUPTED} />;
  return <VerifyEmailForm {...pending} onResent={markCodeSent} />;
}

/** Granica pokušaja važi i za novi kod, pa osoba mora znati koliko da čeka. */
async function verifyCode(values: VerifyEmailInput): Promise<CurrentUser> {
  try {
    return await verifyEmail(values);
  } catch (error) {
    if (!hasErrorKey(error, ErrorKey.COMMON.TOO_MANY_REQUESTS)) throw error;
    throw new ApiError(ErrorKey.AUTH.CODE_ATTEMPTS_EXCEEDED, {}, error.message);
  }
}

interface VerifyEmailFormProps extends PendingVerification {
  onResent: () => void;
}

function VerifyEmailForm({ email, password, codeSentAt, onResent }: VerifyEmailFormProps) {
  const { t } = useTranslation(I18N_NAMESPACE.AUTH);
  const { keepReturn } = useReturnAfterSignIn();
  const setCurrentUser = useSetCurrentUser();
  const [isResent, setIsResent] = useState(false);
  const { form, submit, errorOf, isPending, alertMessage } = useApiForm<VerifyEmailInput, VerifyEmailInput>({
    schema: verifyEmailSchema,
    defaultValues: { email, password, code: "" },
    // Ispravan kod odmah prijavljuje osobu; GuestRoute je vodi dalje.
    onSubmit: async (values) => {
      setIsResent(false);
      await setCurrentUser(await verifyCode(values));
    },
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
    setIsResent(true);
    onResent();
  }

  return (
    <AuthPage title={t("verify.title")} width="form">
      <SentTo message={codeSentAt === null ? "verify.enterLatest" : "verify.sentTo"} email={email} />
      <Alert tone="error">{alertMessage}</Alert>
      <form noValidate onSubmit={submit}>
        <CodeField purpose={AUTH_CODE_PURPOSE.EMAIL_VERIFICATION} field={code} error={errorOf("code")} />
        <SubmitButton isPending={isPending}>{t("verify.submit")}</SubmitButton>
      </form>
      <ResendCode email={email} codeSentAt={codeSentAt} isResent={isResent} onResent={handleResent} />
      <Link href={keepReturn(CLIENT_ROUTE.REGISTER)} className={TEXT_LINK_STYLE}>
        {t("verify.changeEmail")}
      </Link>
    </AuthPage>
  );
}
