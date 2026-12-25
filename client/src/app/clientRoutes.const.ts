import { SCREEN, type ScreenKey } from "@shared/access/catalog";
import { NEW_PASSWORD_PATH } from "@shared/constants/passwordResetLink.const";
import { normalizePath } from "@shared/pages/normalizePath";
import { CALL_PATH_PATTERN, CALLS_PATH } from "@shared/constants/call.const";
import { PUBLIC_PAGE, PUBLIC_PAGE_PATH } from "@shared/constants/publicPage.const";

export const CLIENT_ROUTE = {
  /** Javna početna; vide je i posjetilac i prijavljena osoba. */
  LANDING: PUBLIC_PAGE_PATH[PUBLIC_PAGE.LANDING],
  /** Početna prijavljene osobe. */
  HOME: "/pocetna",
  SIGN_IN: "/prijava",
  REGISTER: "/registracija",
  VERIFY_EMAIL: "/potvrda-emaila",
  /** Jedini ekran koji radi dok račun nema lične podatke. */
  COMPLETE_PROFILE: "/dopuni-podatke",
  FORGOT_PASSWORD: "/zaboravljena-lozinka",
  NEW_PASSWORD: NEW_PASSWORD_PATH,
  TERMS_OF_USE: PUBLIC_PAGE_PATH[PUBLIC_PAGE.TERMS_OF_USE],
  PRIVACY_POLICY: PUBLIC_PAGE_PATH[PUBLIC_PAGE.PRIVACY_POLICY],
  PAYMENT_SECURITY: PUBLIC_PAGE_PATH[PUBLIC_PAGE.PAYMENT_SECURITY],
  YOUTH_BANKS: "/omladinske-banke",
  CALLS: CALLS_PATH,
  /** Javna stranica jednog poziva. */
  CALL: CALL_PATH_PATTERN,
  SUPPORT_PROJECTS: "/podrzi-projekte",
  RESULTS: PUBLIC_PAGE_PATH[PUBLIC_PAGE.RESULTS],
  CALENDAR: "/kalendar",
  NOTIFICATIONS: "/obavjestenja",
  MESSAGES: "/poruke",
  PROFILE: "/moj-profil",
  SETTINGS: "/postavke",
  GUIDE: "/uputstvo",
  /** Otvorena i bez prijave: pomoć traži i osoba koja se ne može prijaviti. */
  HELP: "/pomoc",
} as const;

/** Dijelovi Postavki; svaki ima svoju adresu, da se može otvoriti linkom. */
export const SETTINGS_SECTION = {
  PROFILE: "profile",
  SECURITY: "security",
  PRIVACY: "privacy",
  ACCOUNT: "account",
} as const;
export type SettingsSection = (typeof SETTINGS_SECTION)[keyof typeof SETTINGS_SECTION];

export const SETTINGS_ROUTE: Record<SettingsSection, string> = {
  [SETTINGS_SECTION.PROFILE]: CLIENT_ROUTE.SETTINGS,
  [SETTINGS_SECTION.SECURITY]: `${CLIENT_ROUTE.SETTINGS}/sigurnost`,
  [SETTINGS_SECTION.PRIVACY]: `${CLIENT_ROUTE.SETTINGS}/privatnost`,
  [SETTINGS_SECTION.ACCOUNT]: `${CLIENT_ROUTE.SETTINGS}/racun`,
};

/** Adrese ekrana iz kataloga prava. */
export const SCREEN_ROUTE: Record<ScreenKey, string> = {
  [SCREEN.BANKS]: "/banke",
  [SCREEN.BANK_PEOPLE]: "/banke-ljudi",
  // Javna lista je na `/pozivi`, pa administracija ima svoju adresu.
  [SCREEN.CALLS]: "/upravljanje-pozivima",
  [SCREEN.USERS]: "/korisnici",
  [SCREEN.PACKAGES]: "/paketi",
  [SCREEN.USER_BANKS]: "/osobe-banke",
  [SCREEN.USER_ACCESS]: "/osobe-ekrani",
  [SCREEN.NOTIFICATION_TEMPLATES]: "/sabloni-obavijesti",
  [SCREEN.NOTIFICATION_LOG]: "/dnevnik-slanja",
  [SCREEN.PUBLIC_PAGES]: "/javne-stranice",
  [SCREEN.LEGAL_PAGES]: "/pravne-stranice",
  [SCREEN.SUPPORT]: "/podrska",
  [SCREEN.SECURITY_LOGS]: "/sigurnost-logovi",
  [SCREEN.SECURITY_EVENTS]: "/sigurnost-dogadjaji",
  [SCREEN.SECURITY_RESTRICTIONS]: "/sigurnost-zemlje-domeni",
  [SCREEN.SECURITY_IP_ACCESS]: "/sigurnost-pristup",
};

const PUBLIC_ROUTES: ReadonlySet<string> = new Set([
  CLIENT_ROUTE.LANDING,
  CLIENT_ROUTE.YOUTH_BANKS,
  CLIENT_ROUTE.CALLS,
  CLIENT_ROUTE.SUPPORT_PROJECTS,
  CLIENT_ROUTE.RESULTS,
  CLIENT_ROUTE.TERMS_OF_USE,
  CLIENT_ROUTE.PRIVACY_POLICY,
  CLIENT_ROUTE.PAYMENT_SECURITY,
  CLIENT_ROUTE.HELP,
]);

/** Javna lista poziva ili stranica jednog poziva. */
export function isCallsRoute(location: string): boolean {
  const path = normalizePath(location);
  return path === CLIENT_ROUTE.CALLS || path.startsWith(`${CLIENT_ROUTE.CALLS}/`);
}

/** Javna stranica: prijavljena osoba je vidi kao posjetilac, bez menija aplikacije. */
export function isPublicRoute(location: string): boolean {
  return PUBLIC_ROUTES.has(normalizePath(location)) || isCallsRoute(location);
}

/** Adresa ekrana ili stranice ispod njega. */
export function isScreenOpen(location: string, screen: ScreenKey): boolean {
  const route = SCREEN_ROUTE[screen];
  return location === route || location.startsWith(`${route}/`);
}
