/** Javne stranice čiji se sadržaj uređuje u aplikaciji. */
export const PUBLIC_PAGE = {
  LANDING: "landing",
  TERMS_OF_USE: "terms-of-use",
  PRIVACY_POLICY: "privacy-policy",
  PAYMENT_SECURITY: "payment-security",
  RESULTS: "results",
} as const;
export type PublicPageKey = (typeof PUBLIC_PAGE)[keyof typeof PUBLIC_PAGE];

/** Javna adresa stranice; server po njoj prepoznaje koje podatke upisuje u zaglavlje, a klijent koji ekran otvara. */
export const PUBLIC_PAGE_PATH = {
  [PUBLIC_PAGE.LANDING]: "/",
  [PUBLIC_PAGE.TERMS_OF_USE]: "/uslovi-koristenja",
  [PUBLIC_PAGE.PRIVACY_POLICY]: "/politika-privatnosti",
  [PUBLIC_PAGE.PAYMENT_SECURITY]: "/sigurnost-placanja",
  [PUBLIC_PAGE.RESULTS]: "/nasi-rezultati",
} as const satisfies Record<PublicPageKey, string>;

/** Verzija stranice koja još nijednom nije sačuvana. */
export const UNSAVED_PAGE_VERSION = 0;

export const PAGE_TEXT_MAX_LENGTH = {
  LABEL: 60,
  TITLE: 200,
  DESCRIPTION: 5000,
  LINK: 500,
  /** Jedan blok formatiranog teksta. */
  RICH_TEXT: 50_000,
  SEO_TITLE: 255,
  /** Pretraživači duži opis odsijeku. */
  SEO_DESCRIPTION: 160,
  SOCIAL_DESCRIPTION: 1000,
} as const;
