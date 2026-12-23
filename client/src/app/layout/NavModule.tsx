import { useId, useState, type ComponentType } from "react";
import { useTranslation } from "react-i18next";
import { Link, useLocation } from "wouter";
import { ACCESS_MODULE, SCREEN_GROUP, type AccessModuleKey, type CatalogScreen } from "@shared/access/catalog";
import { ChevronIcon, ShieldIcon } from "../../components/ui/icons";
import { I18N_NAMESPACE } from "../../i18n/namespaces";
import { SCREEN_ROUTE } from "../clientRoutes.const";
import { NAV_ROW_STYLE } from "./navStyles";
import { NavTile } from "./NavTile";

const MODULE_ICON: Record<AccessModuleKey, ComponentType<{ className?: string }>> = {
  [ACCESS_MODULE.ADMINISTRATION]: ShieldIcon,
};

const SCREEN_GROUPS = Object.values(SCREEN_GROUP);

interface NavModuleProps {
  module: AccessModuleKey;
  screens: readonly CatalogScreen[];
  isMini: boolean;
  onExpand?: () => void;
  onNavigate?: () => void;
}

/** Modul s ekranima: prvo ekrani direktno u modulu, pa podmeniji. */
export function NavModule({ module, screens, isMini, onExpand, onNavigate }: NavModuleProps) {
  const { t } = useTranslation(I18N_NAMESPACE.ACCESS);
  const listId = useId();
  const [isOpen, setIsOpen] = useState(true);
  const isListShown = isOpen && !isMini;
  const inGroup = (group: CatalogScreen["group"]) => screens.filter((screen) => screen.group === group);
  const groups = SCREEN_GROUPS.map((group) => ({ group, items: inGroup(group) })).filter(({ items }) => items.length > 0);

  function toggle(): void {
    setIsOpen(isMini || !isOpen);
    if (isMini) onExpand?.();
  }

  return (
    <div>
      <button
        type="button"
        aria-label={isMini ? t(`module.${module}`) : undefined}
        aria-expanded={isListShown}
        aria-controls={isListShown ? listId : undefined}
        onClick={toggle}
        className={NAV_ROW_STYLE}
      >
        <NavTile icon={MODULE_ICON[module]} />
        {!isMini && (
          <>
            <span className="min-w-0 flex-1">{t(`module.${module}`)}</span>
            <ChevronIcon className={`size-4 transition-transform ${isOpen ? "rotate-90" : ""}`} />
          </>
        )}
      </button>
      {isListShown && (
        <ul id={listId} className="mt-1 ml-6 border-l-2 border-sidebar-line pl-3">
          {inGroup(null).map(({ screen }) => (
            <ScreenLink key={screen} screen={screen} onNavigate={onNavigate} />
          ))}
          {groups.map(({ group, items }) => (
            <li key={group}>
              <p className="px-3 pt-2 pb-1 font-semibold">{t(`group.${group}`)}</p>
              <ul className="ml-3 border-l-2 border-sidebar-line pl-2">
                {items.map(({ screen }) => (
                  <ScreenLink key={screen} screen={screen} onNavigate={onNavigate} />
                ))}
              </ul>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function ScreenLink({ screen, onNavigate }: Pick<CatalogScreen, "screen"> & Pick<NavModuleProps, "onNavigate">) {
  const { t } = useTranslation(I18N_NAMESPACE.ACCESS);
  const [location] = useLocation();
  return (
    <li>
      <Link
        href={SCREEN_ROUTE[screen]}
        onClick={onNavigate}
        aria-current={location === SCREEN_ROUTE[screen] ? "page" : undefined}
        className="flex min-h-touch items-center rounded-field px-3 transition-colors hover:bg-card/40 lg:min-h-control aria-[current=page]:bg-card aria-[current=page]:font-semibold aria-[current=page]:shadow-raised"
      >
        {t(`screen.${screen}`)}
      </Link>
    </li>
  );
}
