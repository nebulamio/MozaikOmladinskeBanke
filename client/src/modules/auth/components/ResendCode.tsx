import { useMutation } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { RATE_LIMIT_RULE } from "@shared/constants/rateLimit.const";
import { getApiErrorMessage } from "../../../api/getApiErrorMessage";
import { MS_PER_MINUTE } from "../../../app/time.const";
import { Alert } from "../../../components/ui/Alert";
import { TEXT_LINK_STYLE } from "../../../components/ui/buttonStyles";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { resendVerification } from "../auth.api";
import { useSecondsUntil } from "../useSecondsUntil";

const COOLDOWN_MS = RATE_LIMIT_RULE.VERIFY_RESEND_COOLDOWN_PER_EMAIL.windowMinutes * MS_PER_MINUTE;

interface ResendCodeProps {
  email: string;
  codeRequestedAt: number;
  onResent: () => void;
}

export function ResendCode({ email, codeRequestedAt, onResent }: ResendCodeProps) {
  const { t } = useTranslation(I18N_NAMESPACE.AUTH);
  const secondsLeft = useSecondsUntil(codeRequestedAt + COOLDOWN_MS);
  const resend = useMutation({ mutationFn: () => resendVerification(email), onSuccess: onResent });

  return (
    <div className="mt-3">
      <div className="flex flex-wrap items-center justify-between gap-x-3 text-muted">
        <span>{t("verify.notReceived")}</span>
        <button
          type="button"
          disabled={resend.isPending || secondsLeft > 0}
          onClick={() => resend.mutate()}
          className={TEXT_LINK_STYLE}
        >
          {secondsLeft > 0 ? t("verify.resendIn", { seconds: secondsLeft }) : t("verify.resend")}
        </button>
      </div>
      <Alert tone="success">{resend.isSuccess && t("verify.resent")}</Alert>
      <Alert tone="error">{resend.isError && getApiErrorMessage(resend.error)}</Alert>
    </div>
  );
}
