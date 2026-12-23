import { SCREEN, type ScreenKey } from "@shared/access/catalog";
import { PUBLIC_PAGE, type PublicPageKey } from "@shared/constants/publicPage.const";

export const CLIENT_ROUTE = {
  /** Javna početna; vide je i posjetilac i prijavljena osoba. */
  LANDING: "/",
  /** Početna prijavljene osobe. */
  HOME: "/pocetna",
  SIGN_IN: "/prijava",
  REGISTER: "/registracija",
  VERIFY_EMAIL: "/potvrda-emaila",
  FORGOT_PASSWORD: "/zaboravljena-lozinka",
  NEW_PASSWORD: "/nova-lozinka",
  TERMS_OF_USE: "/uslovi-koristenja",
  PRIVACY_POLICY: "/politika-privatnosti",
  PAYMENT_SECURITY: "/sigurnost-placanja",
  YOUTH_BANKS: "/omladinske-banke",
  CALLS: "/pozivi",
  SUPPORT_PROJECTS: "/podrzi-projekte",
  RESULTS: "/nasi-rezultati",
  CALENDAR: "/kalendar",
  NOTIFICATIONS: "/obavjestenja",
  MESSAGES: "/poruke",
  PROFILE: "/moj-profil",
  SETTINGS: "/postavke",
  GUIDE: "/uputstvo",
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
  [SCREEN.USERS]: "/korisnici",
  [SCREEN.PACKAGES]: "/paketi",
  [SCREEN.USER_BANKS]: "/osobe-banke",
  [SCREEN.USER_ACCESS]: "/osobe-ekrani",
  [SCREEN.PUBLIC_PAGES]: "/javne-stranice",
  [SCREEN.LEGAL_PAGES]: "/pravne-stranice",
};

/** Adresa javne stranice i adresa na kojoj se uređuje. */
export const PUBLIC_PAGE_ROUTE: Record<PublicPageKey, { view: string; edit: string }> = {
  // Landing na javnoj adresi izgleda svima isto, pa se uređuje na posebnoj.
  [PUBLIC_PAGE.LANDING]: { view: CLIENT_ROUTE.LANDING, edit: `${SCREEN_ROUTE[SCREEN.PUBLIC_PAGES]}/landing` },
  [PUBLIC_PAGE.TERMS_OF_USE]: { view: CLIENT_ROUTE.TERMS_OF_USE, edit: CLIENT_ROUTE.TERMS_OF_USE },
  [PUBLIC_PAGE.PRIVACY_POLICY]: { view: CLIENT_ROUTE.PRIVACY_POLICY, edit: CLIENT_ROUTE.PRIVACY_POLICY },
  [PUBLIC_PAGE.PAYMENT_SECURITY]: { view: CLIENT_ROUTE.PAYMENT_SECURITY, edit: CLIENT_ROUTE.PAYMENT_SECURITY },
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
]);

/** Javna stranica: prijavljena osoba je vidi kao posjetilac, bez menija aplikacije. */
export function isPublicRoute(location: string): boolean {
  // Ruter ne razlikuje velika i mala slova ni kosu crtu na kraju, pa ne smije ni ova provjera.
  const route = location.toLowerCase().replace(/\/$/, "");
  return PUBLIC_ROUTES.has(route || CLIENT_ROUTE.LANDING);
}

/** Adresa ekrana ili stranice ispod njega. */
export function isScreenOpen(location: string, screen: ScreenKey): boolean {
  const route = SCREEN_ROUTE[screen];
  return location === route || location.startsWith(`${route}/`);
}
