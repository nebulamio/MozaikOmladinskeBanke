import { useId, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link, useLocation } from "wouter";
import { SCREEN_GROUP, type AccessModuleKey, type CatalogScreen, type ScreenGroupKey } from "@shared/access/catalog";
import { ChevronIcon } from "../../components/ui/icons";
import { I18N_NAMESPACE } from "../../i18n/namespaces";
import { MODULE_ICON } from "../../modules/access/moduleIcons.const";
import { isScreenOpen, SCREEN_ROUTE } from "../clientRoutes.const";
import { NAV_ROW_STYLE, NAV_SCREEN_STYLE, navIconStyle } from "./navStyles";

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
  const [location] = useLocation();
  const listId = useId();
  const [isOpen, setIsOpen] = useState(true);
  const isCurrent = screens.some(({ screen }) => isScreenOpen(location, screen));
  const isListShown = isOpen && !isMini;
  const Icon = MODULE_ICON[module];
  const inGroup = (group: CatalogScreen["group"]) => screens.filter((screen) => screen.group === group);
  const groups = SCREEN_GROUPS.map((group) => ({ group, items: inGroup(group) })).filter(({ items }) => items.length > 0);

  function toggle(): void {
    setIsOpen(isMini || !isOpen);
    if (isMini) onExpand?.();
  }

  return (
    <div className="pt-1.5">
      <button
        type="button"
        aria-label={isMini ? t(`module.${module}`) : undefined}
        aria-expanded={isListShown}
        aria-controls={isListShown ? listId : undefined}
        // Dok se ekrani ne vide, modul sam pokazuje gdje se osoba nalazi.
        aria-current={(isCurrent && !isListShown) || undefined}
        onClick={toggle}
        className={NAV_ROW_STYLE}
      >
        <Icon className={navIconStyle(isCurrent)} />
        {!isMini && (
          <>
            <span className="min-w-0 flex-1">{t(`module.${module}`)}</span>
            <ChevronIcon className={`size-4 text-on-navy-muted transition-transform ${isOpen ? "rotate-90" : ""}`} />
          </>
        )}
      </button>
      {isListShown && (
        <ul id={listId}>
          {inGroup(null).map(({ screen }) => (
            <ScreenLink key={screen} screen={screen} onNavigate={onNavigate} />
          ))}
          {groups.map(({ group, items }) => (
            <li key={group}>
              <GroupLink group={group} items={items} onNavigate={onNavigate} />
              <ul>
                {items.map(({ screen }) => (
                  <ScreenLink key={screen} screen={screen} isInGroup onNavigate={onNavigate} />
                ))}
              </ul>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

interface GroupLinkProps extends Pick<NavModuleProps, "onNavigate"> {
  group: ScreenGroupKey;
  items: readonly CatalogScreen[];
}

/** Naziv podmenija vodi na njegov prvi ekran. */
function GroupLink({ group, items, onNavigate }: GroupLinkProps) {
  const { t } = useTranslation(I18N_NAMESPACE.ACCESS);
  const [location] = useLocation();
  const [first] = items;
  if (!first) return null;
  const isCurrent = items.some(({ screen }) => isScreenOpen(location, screen));
  return (
    <Link
      href={SCREEN_ROUTE[first.screen]}
      onClick={onNavigate}
      className={`flex min-h-touch items-center rounded-field pr-3 pl-11 text-hint transition-colors hover:bg-navy-soft lg:min-h-control ${isCurrent ? "font-bold text-on-brand" : "font-medium text-on-navy-muted"}`}
    >
      {t(`group.${group}`)}
    </Link>
  );
}

interface ScreenLinkProps extends Pick<CatalogScreen, "screen">, Pick<NavModuleProps, "onNavigate"> {
  /** Ekran u podmeniju je uvučen ispod naziva podmenija. */
  isInGroup?: boolean;
}

function ScreenLink({ screen, isInGroup = false, onNavigate }: ScreenLinkProps) {
  const { t } = useTranslation(I18N_NAMESPACE.ACCESS);
  const [location] = useLocation();
  return (
    <li>
      <Link
        href={SCREEN_ROUTE[screen]}
        onClick={onNavigate}
        aria-current={isScreenOpen(location, screen) ? "page" : undefined}
        className={`${NAV_SCREEN_STYLE} ${isInGroup ? "pl-14" : "pl-11"}`}
      >
        {t(`screen.${screen}`)}
      </Link>
    </li>
  );
}
