/** Javne stranice čiji se sadržaj uređuje u aplikaciji. */
export const PUBLIC_PAGE = {
  LANDING: "landing",
  TERMS_OF_USE: "terms-of-use",
  PRIVACY_POLICY: "privacy-policy",
  PAYMENT_SECURITY: "payment-security",
  RESULTS: "results",
} as const;
export type PublicPageKey = (typeof PUBLIC_PAGE)[keyof typeof PUBLIC_PAGE];

/** Verzija stranice koja još nijednom nije sačuvana. */
export const UNSAVED_PAGE_VERSION = 0;

export const PAGE_TEXT_MAX_LENGTH = {
  LABEL: 60,
  TITLE: 200,
  DESCRIPTION: 5000,
  LINK: 500,
  /** Jedan blok formatiranog teksta. */
  RICH_TEXT: 50_000,
} as const;
