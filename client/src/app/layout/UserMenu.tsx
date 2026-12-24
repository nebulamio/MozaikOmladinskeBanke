import { useTranslation } from "react-i18next";
import { Link } from "wouter";
import type { CurrentUser } from "@shared/api/authContract";
import { Avatar } from "../../components/ui/Avatar";
import { Popover } from "../../components/ui/Popover";
import { fullName } from "../../modules/access/fullName";
import { SignOutButton } from "../../modules/auth/components/SignOutButton";
import { CLIENT_ROUTE, isPublicRoute } from "../clientRoutes.const";

const LINKS = [
  { path: CLIENT_ROUTE.PROFILE, label: "nav.profile" },
  { path: CLIENT_ROUTE.SETTINGS, label: "nav.settings" },
  { path: CLIENT_ROUTE.GUIDE, label: "nav.guide" },
  { path: CLIENT_ROUTE.HELP, label: "nav.help" },
] as const;

/** Prijavljena osoba: ime, uloga, lične stranice i odjava. */
export function UserMenu({ user, isSystemAdmin }: { user: CurrentUser; isSystemAdmin: boolean }) {
  const { t } = useTranslation();
  const name = fullName(user);
  // Dok osoba ne dopuni lične podatke, otvaraju joj se samo javne stranice.
  const links = user.mustCompleteProfile ? LINKS.filter(({ path }) => isPublicRoute(path)) : LINKS;

  return (
    <Popover
      label={t("nav.account", { name })}
      buttonClassName="flex min-h-touch items-center gap-2 rounded-full bg-soft p-0.5 text-left transition-colors hover:bg-divider sm:pr-4"
      trigger={
        <>
          <Avatar firstName={user.firstName} lastName={user.lastName} isSelf />
          <span className="hidden max-w-48 min-w-0 leading-tight sm:block lg:max-xl:max-w-24">
            <span className="block truncate font-semibold">{name}</span>
            {isSystemAdmin && <span className="block text-xs text-muted">{t("nav.global")}</span>}
          </span>
        </>
      }
    >
      {(close) => (
        <>
          <div className="border-b border-soft px-4 py-3">
            <p className="font-semibold wrap-anywhere">{name}</p>
            <p className="text-hint wrap-anywhere text-muted">{user.email}</p>
            {isSystemAdmin && (
              <p className="text-hint text-muted">
                {t("nav.mainRole")}: {t("nav.systemAdmin")} · {t("nav.global")}
              </p>
            )}
          </div>
          <ul className="py-1">
            {links.map(({ path, label }) => (
              <li key={path}>
                <Link href={path} onClick={close} className="flex min-h-touch items-center px-4 hover:bg-row">
                  {t(label)}
                </Link>
              </li>
            ))}
          </ul>
          <div className="border-t border-soft">
            <SignOutButton />
          </div>
        </>
      )}
    </Popover>
  );
}
