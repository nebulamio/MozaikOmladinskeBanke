import { useTranslation } from "react-i18next";
import { Link } from "wouter";
import { APP_NAME } from "@shared/constants/app.const";
import { CLIENT_ROUTE } from "../clientRoutes.const";
import logoUrl from "../../assets/ob-logo-full.png";
import { useCurrentUser } from "../../modules/auth/useCurrentUser";
import { BUTTON_STYLE } from "../../components/ui/buttonStyles";

export function PublicHeader() {
  const { t } = useTranslation();
  const { data: user } = useCurrentUser();

  return (
    <header className="sticky top-0 z-10 bg-card">
      <div className="flex h-header items-center justify-between gap-3 px-4">
        <Link href={CLIENT_ROUTE.HOME} className="flex min-h-touch items-center">
          <img src={logoUrl} alt={APP_NAME} className="h-10 w-auto" />
        </Link>
        {!user && (
          <Link href={CLIENT_ROUTE.SIGN_IN} className={BUTTON_STYLE.outline}>
            {t("nav.signIn")}
          </Link>
        )}
      </div>
      <div aria-hidden="true" className="h-0.5 bg-linear-to-r from-brand via-accent to-brand opacity-60" />
    </header>
  );
}
