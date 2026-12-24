import { ACCESS_MODULE, type AccessModuleKey, type ScreenKey } from "@shared/access/catalog";
import { BankIcon, BellIcon, PageIcon, ShieldIcon, type IconComponent } from "../../components/ui/icons";
import { findScreenPlace } from "./screenPlace";

export const MODULE_ICON: Record<AccessModuleKey, IconComponent> = {
  [ACCESS_MODULE.YOUTH_BANKS]: BankIcon,
  [ACCESS_MODULE.CONTENT]: PageIcon,
  [ACCESS_MODULE.NOTIFICATIONS]: BellIcon,
  [ACCESS_MODULE.ADMINISTRATION]: ShieldIcon,
};

/** Ekran u zaglavlju nosi ikonu svog modula, istu kao u meniju. */
export function getScreenIcon(screen: ScreenKey): IconComponent {
  const place = findScreenPlace(screen);
  return place ? MODULE_ICON[place.module] : PageIcon;
}
