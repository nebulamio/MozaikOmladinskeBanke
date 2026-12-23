import { useTranslation } from "react-i18next";
import { Link } from "wouter";
import type { ScreenKey } from "@shared/access/catalog";
import { APP_NAME } from "@shared/constants/app.const";
import logoUrl from "../../assets/ob-logo-full.png";
import { BUTTON_STYLE } from "../../components/ui/buttonStyles";
import { BellIcon, MessageIcon } from "../../components/ui/icons";
import { useCurrentUser } from "../../modules/auth/useCurrentUser";
import { CLIENT_ROUTE } from "../clientRoutes.const";
import { InboxPopover } from "./InboxPopover";
import { MobileMenu } from "./MobileMenu";
import { PublicLinks } from "./PublicLinks";
import { UserMenu } from "./UserMenu";

/** Isti header prije i poslije prijave; visina mora ostati `header`, jer se paneli otvaraju ispod nje. */
export function AppHeader({ screens, isSystemAdmin }: { screens: readonly ScreenKey[]; isSystemAdmin: boolean }) {
  const { t } = useTranslation();
  const { data: user, isFetched } = useCurrentUser();

  return (
    <header className="sticky top-0 z-10 flex h-header items-center gap-1.5 bg-card/95 px-3 backdrop-blur-sm sm:gap-2 sm:px-4">
      <MobileMenu screens={screens} isSystemAdmin={isSystemAdmin} isSignedIn={Boolean(user)} />
      <Link href={CLIENT_ROUTE.HOME} className="flex min-h-touch min-w-0 items-center lg:shrink-0">
        <img src={logoUrl} alt={APP_NAME} className="h-10 w-auto max-w-full object-contain object-left" />
      </Link>
      <PublicLinks className="hidden flex-1 justify-center lg:flex" />
      <div className="ml-auto flex shrink-0 items-center gap-1.5 sm:gap-2 lg:ml-0">
        {user ? (
          <>
            <InboxPopover
              title={t("nav.notifications")}
              icon={BellIcon}
              emptyText={t("placeholder.notifications")}
              allLabel={t("nav.allNotifications")}
              allPath={CLIENT_ROUTE.NOTIFICATIONS}
            />
            <InboxPopover
              title={t("nav.messages")}
              icon={MessageIcon}
              emptyText={t("placeholder.messages")}
              allLabel={t("nav.allMessages")}
              allPath={CLIENT_ROUTE.MESSAGES}
            />
            <UserMenu user={user} isSystemAdmin={isSystemAdmin} />
          </>
        ) : (
          // Dok se osoba učitava, ne zna se da li je prijavljena.
          isFetched && (
            <>
              <Link href={CLIENT_ROUTE.SIGN_IN} className={`${BUTTON_STYLE.secondary} max-sm:px-2.5`}>
                {t("nav.signIn")}
              </Link>
              <Link href={CLIENT_ROUTE.REGISTER} className={`${BUTTON_STYLE.primary} max-sm:px-2.5`}>
                {t("nav.register")}
              </Link>
            </>
          )
        )}
      </div>
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-0.5 bg-linear-to-r from-brand via-accent to-brand opacity-60"
      />
    </header>
  );
}
