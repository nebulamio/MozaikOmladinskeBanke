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
  /** Javna lista i stranica banke. */
  PUBLIC_BANKS: "publicBanks",
  /** Administracija poziva. */
  CALLS: "calls",
  /** Javna lista poziva. */
  CALL_LIST: "callList",
  /** Javna stranica jednog poziva. */
  CALL_PAGE: "callPage",
  PUBLIC_PAGES: "publicPages",
  /** Članci i kategorije: administracija, stranica članka i blok na javnim stranicama. */
  ARTICLES: "articles",
  /** Administracija kvizova i ekran rezultata. */
  QUIZZES: "quizzes",
  /** Popunjavanje kviza, na svojoj stranici i u bloku. */
  QUIZ_PAGE: "quizPage",
  HELP: "help",
  SUPPORT: "support",
  SECURITY: "security",
  NOTIFICATIONS: "notifications",
  COOKIE_CONSENT: "cookieConsent",
} as const;

export type I18nNamespace = (typeof I18N_NAMESPACE)[keyof typeof I18N_NAMESPACE];

/** Katalog za ključeve bez prefiksa. */
export const DEFAULT_NAMESPACE = I18N_NAMESPACE.COMMON;
