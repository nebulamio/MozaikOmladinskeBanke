import { useTranslation } from "react-i18next";
import { PASSWORD_RULE } from "@shared/constants/password.const";
import { checkPasswordRules } from "@shared/validation/password";
import { CheckIcon } from "../../../components/ui/icons";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";

const RULES = Object.values(PASSWORD_RULE);

export function PasswordRules({ password }: { password: string }) {
  const { t } = useTranslation(I18N_NAMESPACE.AUTH);
  const isMet = checkPasswordRules(password);

  return (
    <ul aria-label={t("passwordRules.label")} className="flex flex-wrap gap-1.5 text-xs">
      {RULES.map((rule) => (
        <li
          key={rule}
          className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 ${
            isMet[rule] ? "border-success bg-success-soft text-success" : "border-line text-muted"
          }`}
        >
          {isMet[rule] && <CheckIcon className="size-3" />}
          {t(`passwordRule.${rule}`)}
          <span className="sr-only">{isMet[rule] ? t("passwordRules.met") : t("passwordRules.notMet")}</span>
        </li>
      ))}
    </ul>
  );
}
