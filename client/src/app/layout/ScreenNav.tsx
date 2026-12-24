import { useTranslation } from "react-i18next";
import { Link, useLocation } from "wouter";
import { ACCESS_CATALOG, type ScreenKey } from "@shared/access/catalog";
import { CalendarIcon, HomeIcon } from "../../components/ui/icons";
import { CLIENT_ROUTE } from "../clientRoutes.const";
import { NavModule } from "./NavModule";
import { NAV_ROW_STYLE, navIconStyle } from "./navStyles";

/** Stranice koje ima svaka prijavljena osoba. */
const PAGES = [
  { path: CLIENT_ROUTE.HOME, label: "nav.home", icon: HomeIcon },
  { path: CLIENT_ROUTE.CALENDAR, label: "nav.calendar", icon: CalendarIcon },
] as const;

interface ScreenNavProps {
  screens: readonly ScreenKey[];
  isSystemAdmin: boolean;
  /** Samo ikone; klik na modul tada širi meni. */
  isMini?: boolean;
  onExpand?: () => void;
  onNavigate?: () => void;
}

/** Početna, Kalendar i dozvoljeni ekrani po modulima iz kataloga. */
export function ScreenNav({ screens, isSystemAdmin, isMini = false, onExpand, onNavigate }: ScreenNavProps) {
  const { t } = useTranslation();
  const [location] = useLocation();
  const modules = ACCESS_CATALOG.map(({ module, screens: all }) => ({
    module,
    visible: all.filter(({ screen }) => screens.includes(screen)),
  })).filter(({ visible }) => visible.length > 0);

  return (
    <>
      {isSystemAdmin && <SystemAdminCard isMini={isMini} />}
      <nav aria-label={t("nav.screens")} className="space-y-0.5 p-3 [&_:focus-visible]:outline-accent">
        {PAGES.map(({ path, label, icon: Icon }) => {
          const isCurrent = location === path;
          return (
            <Link
              key={path}
              href={path}
              onClick={onNavigate}
              aria-label={isMini ? t(label) : undefined}
              aria-current={isCurrent ? "page" : undefined}
              className={NAV_ROW_STYLE}
            >
              <Icon className={navIconStyle(isCurrent)} />
              {!isMini && t(label)}
            </Link>
          );
        })}
        {modules.map(({ module, visible }) => (
          <NavModule
            key={module}
            module={module}
            screens={visible}
            isMini={isMini}
            onExpand={onExpand}
            onNavigate={onNavigate}
          />
        ))}
      </nav>
    </>
  );
}

function SystemAdminCard({ isMini }: { isMini: boolean }) {
  const { t } = useTranslation();
  return (
    <div className={isMini ? "sr-only" : "border-b border-navy-line px-6 pt-4 pb-3.5"}>
      <p className="text-hint text-on-navy-muted">{t("nav.mainRole")}</p>
      <p className="font-semibold text-on-brand">
        {t("nav.systemAdmin")} <span className="font-normal text-on-navy-muted">· {t("nav.global")}</span>
      </p>
    </div>
  );
}
