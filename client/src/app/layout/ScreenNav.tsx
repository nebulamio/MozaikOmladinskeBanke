import { useTranslation } from "react-i18next";
import { Link, useLocation } from "wouter";
import { ACCESS_CATALOG, hasSystemAdminScreen, type ScreenKey } from "@shared/access/catalog";
import { HomeIcon, ShieldIcon } from "../../components/ui/icons";
import { CLIENT_ROUTE } from "../clientRoutes.const";
import { NavModule } from "./NavModule";
import { NAV_ROW_STYLE } from "./navStyles";
import { NavTile } from "./NavTile";

interface ScreenNavProps {
  screens: readonly ScreenKey[];
  /** Samo ikone; klik na modul tada širi meni. */
  isMini?: boolean;
  onExpand?: () => void;
  onNavigate?: () => void;
}

/** Početna i dozvoljeni ekrani po modulima iz kataloga. */
export function ScreenNav({ screens, isMini = false, onExpand, onNavigate }: ScreenNavProps) {
  const { t } = useTranslation();
  const [location] = useLocation();
  const modules = ACCESS_CATALOG.map(({ module, screens: all }) => ({
    module,
    visible: all.filter(({ screen }) => screens.includes(screen)),
  })).filter(({ visible }) => visible.length > 0);

  return (
    <>
      {!isMini && hasSystemAdminScreen(screens) && <SystemAdminCard />}
      <nav aria-label={t("nav.screens")} className="space-y-1">
        <Link
          href={CLIENT_ROUTE.HOME}
          onClick={onNavigate}
          aria-label={isMini ? t("nav.home") : undefined}
          aria-current={location === CLIENT_ROUTE.HOME ? "page" : undefined}
          className={NAV_ROW_STYLE}
        >
          <NavTile icon={HomeIcon} />
          {!isMini && t("nav.home")}
        </Link>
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

function SystemAdminCard() {
  const { t } = useTranslation();
  return (
    <div className="mb-3 flex items-center gap-2.5 rounded-panel border border-card/80 bg-context p-3 shadow-raised">
      <span className="grid size-9 shrink-0 place-items-center rounded-field bg-tile-solid text-on-brand">
        <ShieldIcon className="size-4.5" />
      </span>
      <div className="min-w-0">
        <p className="text-xs font-semibold tracking-wider text-muted uppercase">{t("nav.mainRole")}</p>
        <p className="font-heading font-bold text-ink">{t("nav.systemAdmin")}</p>
      </div>
    </div>
  );
}
