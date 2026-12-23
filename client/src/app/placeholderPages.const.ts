import { CLIENT_ROUTE } from "./clientRoutes.const";

/** Stranice bez sadržaja; kad modul dođe, red se briše odavde i dobija svoju rutu. */
export const PLACEHOLDER_PAGES = [
  { path: CLIENT_ROUTE.YOUTH_BANKS, label: "nav.youthBanks" },
  { path: CLIENT_ROUTE.CALLS, label: "nav.calls" },
  { path: CLIENT_ROUTE.SUPPORT_PROJECTS, label: "nav.supportProjects" },
  { path: CLIENT_ROUTE.RESULTS, label: "nav.results" },
  { path: CLIENT_ROUTE.CALENDAR, label: "nav.calendar" },
  { path: CLIENT_ROUTE.NOTIFICATIONS, label: "nav.notifications" },
  { path: CLIENT_ROUTE.MESSAGES, label: "nav.messages" },
  { path: CLIENT_ROUTE.PROFILE, label: "nav.profile" },
  { path: CLIENT_ROUTE.SETTINGS, label: "nav.settings" },
  { path: CLIENT_ROUTE.GUIDE, label: "nav.guide" },
] as const;
