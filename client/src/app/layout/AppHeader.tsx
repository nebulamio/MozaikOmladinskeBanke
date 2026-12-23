import { useTranslation } from "react-i18next";
import { Link } from "wouter";
import type { ScreenKey } from "@shared/access/catalog";
import { APP_NAME } from "@shared/constants/app.const";
import logoUrl from "../../assets/ob-logo-full.png";
import { BUTTON_STYLE } from "../../components/ui/buttonStyles";
import { useCurrentUser } from "../../modules/auth/useCurrentUser";
import { CLIENT_ROUTE } from "../clientRoutes.const";
import { MobileMenu } from "./MobileMenu";
import { UserMenu } from "./UserMenu";

/** Isti header prije i poslije prijave; visina mora ostati `header`, jer se paneli otvaraju ispod nje. */
export function AppHeader({ screens }: { screens: readonly ScreenKey[] }) {
  const { t } = useTranslation();
  const { data: user, isFetched } = useCurrentUser();

  return (
    <header className="sticky top-0 z-10 flex h-header items-center gap-3 bg-card/95 px-4 backdrop-blur-sm">
      {user && <MobileMenu screens={screens} />}
      <Link href={CLIENT_ROUTE.HOME} className="mr-auto flex min-h-touch min-w-0 items-center sm:shrink-0">
        <img src={logoUrl} alt={APP_NAME} className="h-10 w-auto max-w-full object-contain object-left" />
      </Link>
      {user ? (
        <UserMenu user={user} />
      ) : (
        // Dok se osoba učitava, ne zna se da li je prijavljena.
        isFetched && (
          <Link href={CLIENT_ROUTE.SIGN_IN} className={BUTTON_STYLE.secondary}>
            {t("nav.signIn")}
          </Link>
        )
      )}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-0.5 bg-linear-to-r from-brand via-accent to-brand opacity-60"
      />
    </header>
  );
}
