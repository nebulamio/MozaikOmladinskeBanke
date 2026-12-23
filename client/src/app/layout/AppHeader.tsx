import { useTranslation } from "react-i18next";
import { Link } from "wouter";
import type { ScreenKey } from "@shared/access/catalog";
import { APP_NAME } from "@shared/constants/app.const";
import logoUrl from "../../assets/ob-logo-full.png";
import { BUTTON_STYLE } from "../../components/ui/buttonStyles";
import { SignOutButton } from "../../modules/auth/components/SignOutButton";
import { useCurrentUser } from "../../modules/auth/useCurrentUser";
import { fullName } from "../../modules/access/fullName";
import { CLIENT_ROUTE } from "../clientRoutes.const";
import { MobileMenu } from "./MobileMenu";

/** Isti header prije i poslije prijave. */
export function AppHeader({ screens }: { screens: readonly ScreenKey[] }) {
  const { t } = useTranslation();
  const { data: user, isFetched } = useCurrentUser();

  return (
    <header className="sticky top-0 z-10 bg-card">
      <div className="flex h-header items-center gap-3 px-4">
        {screens.length > 0 && <MobileMenu screens={screens} />}
        <Link href={CLIENT_ROUTE.HOME} className="mr-auto flex min-h-touch min-w-0 items-center sm:shrink-0">
          <img src={logoUrl} alt={APP_NAME} className="h-10 w-auto max-w-full object-contain object-left" />
        </Link>
        {user ? (
          <>
            <span className="hidden min-w-0 truncate font-semibold sm:block">{fullName(user)}</span>
            <SignOutButton />
          </>
        ) : (
          // Dok se osoba učitava, ne zna se da li je prijavljena.
          isFetched && (
            <Link href={CLIENT_ROUTE.SIGN_IN} className={BUTTON_STYLE.outline}>
              {t("nav.signIn")}
            </Link>
          )
        )}
      </div>
      <div aria-hidden="true" className="h-0.5 bg-linear-to-r from-brand via-accent to-brand opacity-60" />
    </header>
  );
}
