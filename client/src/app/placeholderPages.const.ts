import { CLIENT_ROUTE } from "./clientRoutes.const";

/** Stranice bez sadržaja; kad modul dođe, red se briše odavde i dobija svoju rutu. */
export const PLACEHOLDER_PAGES = [
  { path: CLIENT_ROUTE.YOUTH_BANKS, label: "nav.youthBanks", isPublic: true },
  { path: CLIENT_ROUTE.CALLS, label: "nav.calls", isPublic: true },
  { path: CLIENT_ROUTE.SUPPORT_PROJECTS, label: "nav.supportProjects", isPublic: true },
  { path: CLIENT_ROUTE.RESULTS, label: "nav.results", isPublic: true },
  { path: CLIENT_ROUTE.CALENDAR, label: "nav.calendar", isPublic: false },
  { path: CLIENT_ROUTE.NOTIFICATIONS, label: "nav.notifications", isPublic: false },
  { path: CLIENT_ROUTE.MESSAGES, label: "nav.messages", isPublic: false },
  { path: CLIENT_ROUTE.PROFILE, label: "nav.profile", isPublic: false },
  { path: CLIENT_ROUTE.SETTINGS, label: "nav.settings", isPublic: false },
  { path: CLIENT_ROUTE.GUIDE, label: "nav.guide", isPublic: false },
] as const;
