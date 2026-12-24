/** Jedan katalog po modulu; novi modul dodaje svoj ključ ovdje i fajl u svakom jeziku. */
export const I18N_NAMESPACE = {
  COMMON: "common",
  ERRORS: "errors",
  AUTH: "auth",
  ACCOUNT: "account",
  LEGAL: "legal",
  ACCESS: "access",
  USERS: "users",
  PACKAGES: "packages",
  USER_ACCESS: "userAccess",
  USER_BANKS: "userBanks",
  BANKS: "banks",
  PUBLIC_PAGES: "publicPages",
  HELP: "help",
  SUPPORT: "support",
  SECURITY: "security",
  NOTIFICATIONS: "notifications",
  COOKIE_CONSENT: "cookieConsent",
} as const;

export type I18nNamespace = (typeof I18N_NAMESPACE)[keyof typeof I18N_NAMESPACE];

/** Katalog za ključeve bez prefiksa. */
export const DEFAULT_NAMESPACE = I18N_NAMESPACE.COMMON;
