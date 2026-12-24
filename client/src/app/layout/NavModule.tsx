import { useId, useState, type ComponentType } from "react";
import { useTranslation } from "react-i18next";
import { Link, useLocation } from "wouter";
import { ACCESS_MODULE, SCREEN_GROUP, type AccessModuleKey, type CatalogScreen, type ScreenGroupKey } from "@shared/access/catalog";
import { BellIcon, BuildingIcon, ChevronIcon, PageIcon, ShieldIcon } from "../../components/ui/icons";
import { I18N_NAMESPACE } from "../../i18n/namespaces";
import { isScreenOpen, SCREEN_ROUTE } from "../clientRoutes.const";
import { NAV_ROW_RAISED_STYLE, NAV_ROW_STYLE } from "./navStyles";
import { NavTile } from "./NavTile";

const MODULE_ICON: Record<AccessModuleKey, ComponentType<{ className?: string }>> = {
  [ACCESS_MODULE.YOUTH_BANKS]: BuildingIcon,
  [ACCESS_MODULE.CONTENT]: PageIcon,
  [ACCESS_MODULE.NOTIFICATIONS]: BellIcon,
  [ACCESS_MODULE.ADMINISTRATION]: ShieldIcon,
};

const SUB_ROW_STYLE =
  "flex min-h-touch items-center rounded-field px-3 transition-colors hover:bg-card/40 lg:min-h-control";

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
        className={`${NAV_ROW_STYLE} ${isCurrent ? NAV_ROW_RAISED_STYLE : ""}`}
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
              <GroupLink group={group} items={items} onNavigate={onNavigate} />
              <ul className="ml-3 border-l-2 border-sidebar-line pl-3">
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
      className={`${SUB_ROW_STYLE} ${isCurrent ? "font-semibold" : ""}`}
    >
      {t(`group.${group}`)}
    </Link>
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
        aria-current={isScreenOpen(location, screen) ? "page" : undefined}
        className={`${SUB_ROW_STYLE} relative aria-[current=page]:bg-card aria-[current=page]:font-semibold aria-[current=page]:shadow-raised aria-[current=page]:before:absolute aria-[current=page]:before:-left-[18px] aria-[current=page]:before:size-2.5 aria-[current=page]:before:rounded-full aria-[current=page]:before:bg-brand`}
      >
        {t(`screen.${screen}`)}
      </Link>
    </li>
  );
}
