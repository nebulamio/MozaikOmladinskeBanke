import { useTranslation } from "react-i18next";
import { Link, useLocation } from "wouter";
import { ACCESS_CATALOG, type ScreenKey } from "@shared/access/catalog";
import { CalendarIcon, HomeIcon, ShieldIcon } from "../../components/ui/icons";
import { CLIENT_ROUTE } from "../clientRoutes.const";
import { NavModule } from "./NavModule";
import { NAV_ROW_STYLE } from "./navStyles";
import { NavTile } from "./NavTile";

/** Stranice koje ima svaka prijavljena osoba. */
const PAGES = [
  { path: CLIENT_ROUTE.HOME, label: "nav.home", icon: HomeIcon, isAccent: false },
  { path: CLIENT_ROUTE.CALENDAR, label: "nav.calendar", icon: CalendarIcon, isAccent: true },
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
      <nav aria-label={t("nav.screens")} className="space-y-1">
        {PAGES.map(({ path, label, icon, isAccent }) => (
          <Link
            key={path}
            href={path}
            onClick={onNavigate}
            aria-label={isMini ? t(label) : undefined}
            aria-current={location === path ? "page" : undefined}
            className={NAV_ROW_STYLE}
          >
            <NavTile icon={icon} isAccent={isAccent} />
            {!isMini && t(label)}
          </Link>
        ))}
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
    <div className={`mb-3 flex items-center gap-2.5 rounded-panel border border-card/80 bg-context shadow-raised ${isMini ? "justify-center p-2" : "p-3"}`}>
      <span className="grid size-9 shrink-0 place-items-center rounded-field bg-tile-solid text-on-brand">
        <ShieldIcon className="size-4.5" />
      </span>
      <div className={isMini ? "sr-only" : "min-w-0"}>
        <p className="text-xs font-semibold tracking-wider text-muted uppercase">{t("nav.mainRole")}</p>
        <p className="font-heading font-bold text-ink">{t("nav.systemAdmin")}</p>
        <p className="text-xs text-muted">{t("nav.global")}</p>
      </div>
    </div>
  );
}
