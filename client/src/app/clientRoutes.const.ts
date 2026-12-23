import { SCREEN, type ScreenKey } from "@shared/access/catalog";

export const CLIENT_ROUTE = {
  HOME: "/",
  SIGN_IN: "/prijava",
  REGISTER: "/registracija",
  VERIFY_EMAIL: "/potvrda-emaila",
  FORGOT_PASSWORD: "/zaboravljena-lozinka",
  NEW_PASSWORD: "/nova-lozinka",
  TERMS_OF_USE: "/uslovi-koristenja",
  PRIVACY_POLICY: "/politika-privatnosti",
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

/** Adrese ekrana iz kataloga prava. */
export const SCREEN_ROUTE: Record<ScreenKey, string> = {
  [SCREEN.USERS]: "/korisnici",
  [SCREEN.PACKAGES]: "/paketi",
  [SCREEN.USER_BANKS]: "/osobe-banke",
  [SCREEN.USER_ACCESS]: "/osobe-ekrani",
  [SCREEN.PUBLIC_PAGES]: "/javne-stranice",
};
