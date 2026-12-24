import { useState } from "react";
import { useTranslation } from "react-i18next";
import { ErrorKey } from "@shared/constants/errorKeys.const";
import { RATE_LIMIT_RULE } from "@shared/constants/rateLimit.const";
import { MS_PER_MINUTE } from "@shared/constants/time.const";
import { hasErrorKey } from "../../../api/apiError";
import { getApiErrorMessage } from "../../../api/getApiErrorMessage";
import { useSingleMutation } from "../../../api/useSingleMutation";
import { Alert } from "../../../components/ui/Alert";
import { TEXT_LINK_STYLE } from "../../../components/ui/buttonStyles";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { resendVerification } from "../auth.api";
import { useSecondsUntil } from "../useSecondsUntil";

const COOLDOWN_MS = RATE_LIMIT_RULE.VERIFY_RESEND_COOLDOWN_PER_EMAIL.windowMinutes * MS_PER_MINUTE;

interface ResendCodeProps {
  email: string;
  /** `null`: ne zna se kad je zadnji kod poslan, pa nema odbrojavanja. */
  codeSentAt: number | null;
  /** Novi kod je poslan i od tada nije bilo novog unosa. */
  isResent: boolean;
  onResent: () => void;
}

export function ResendCode({ email, codeSentAt, isResent, onResent }: ResendCodeProps) {
  const { t } = useTranslation(I18N_NAMESPACE.AUTH);
  const [refusedAt, setRefusedAt] = useState(0);
  const secondsLeft = useSecondsUntil(Math.max(codeSentAt ?? 0, refusedAt) + COOLDOWN_MS);
  const resend = useSingleMutation(async () => {
    try {
      await resendVerification(email);
    } catch (error) {
      // Poslije prijave se ne zna kad je zadnji kod poslan; odbijen zahtjev znači da razmak još traje.
      if (hasErrorKey(error, ErrorKey.COMMON.TOO_MANY_REQUESTS)) setRefusedAt(Date.now());
      throw error;
    }
  }, onResent);
  const isBlocked = resend.isPending || secondsLeft > 0;

  return (
    <div className="mt-3">
      <div className="flex flex-wrap items-center justify-between gap-x-3 text-muted">
        <span>{t("verify.notReceived")}</span>
        <button
          type="button"
          aria-disabled={isBlocked}
          onClick={() => {
            if (!isBlocked) resend.run();
          }}
          className={TEXT_LINK_STYLE}
        >
          {secondsLeft > 0 ? t("verify.resendIn", { seconds: secondsLeft }) : t("verify.resend")}
        </button>
      </div>
      <Alert tone="success">{isResent && t("verify.resent")}</Alert>
      <Alert tone="error">{resend.error && getApiErrorMessage(resend.error)}</Alert>
    </div>
  );
}
