import { BellIcon, CalendarIcon, MessageIcon, PageIcon } from "../components/ui/icons";
import { CLIENT_ROUTE } from "./clientRoutes.const";

/** Javne stranice bez sadržaja; kad modul dođe, red se briše odavde i dobija svoju rutu. */
export const PUBLIC_PLACEHOLDER_PAGES = [
  { path: CLIENT_ROUTE.YOUTH_BANKS, label: "nav.youthBanks" },
  { path: CLIENT_ROUTE.CALLS, label: "nav.calls" },
  { path: CLIENT_ROUTE.SUPPORT_PROJECTS, label: "nav.supportProjects" },
] as const;

/** Isto, za stranice prijavljene osobe; ikona ide u zaglavlje ekrana. */
export const PLACEHOLDER_PAGES = [
  { path: CLIENT_ROUTE.CALENDAR, label: "nav.calendar", icon: CalendarIcon },
  { path: CLIENT_ROUTE.NOTIFICATIONS, label: "nav.notifications", icon: BellIcon },
  { path: CLIENT_ROUTE.MESSAGES, label: "nav.messages", icon: MessageIcon },
  { path: CLIENT_ROUTE.GUIDE, label: "nav.guide", icon: PageIcon },
] as const;
