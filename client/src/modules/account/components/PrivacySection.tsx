import { useTranslation } from "react-i18next";
import { Link } from "wouter";
import { CLIENT_ROUTE } from "../../../app/clientRoutes.const";
import { BUTTON_STYLE } from "../../../components/ui/buttonStyles";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";

export function PrivacySection() {
  const { t } = useTranslation(I18N_NAMESPACE.ACCOUNT);
  return (
    <>
      <h3 className="mb-1 font-semibold">{t("privacy.title")}</h3>
      <p className="text-muted">{t("privacy.text")}</p>
      <div className="mt-4 flex flex-wrap gap-2">
        <Link href={CLIENT_ROUTE.PRIVACY_POLICY} className={BUTTON_STYLE.secondary}>
          {t("privacy.privacyPolicy")}
        </Link>
        <Link href={CLIENT_ROUTE.TERMS_OF_USE} className={BUTTON_STYLE.secondary}>
          {t("privacy.termsOfUse")}
        </Link>
      </div>
    </>
  );
}
