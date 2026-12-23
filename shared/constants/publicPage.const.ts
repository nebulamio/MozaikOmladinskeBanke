/** Javne stranice čiji se sadržaj uređuje u aplikaciji. */
export const PUBLIC_PAGE = {
  LANDING: "landing",
} as const;
export type PublicPageKey = (typeof PUBLIC_PAGE)[keyof typeof PUBLIC_PAGE];

/** Verzija stranice koja još nijednom nije sačuvana. */
export const UNSAVED_PAGE_VERSION = 0;

export const PAGE_TEXT_MAX_LENGTH = {
  LABEL: 60,
  TITLE: 200,
  DESCRIPTION: 1000,
  LINK: 500,
} as const;

/** Svaka cjelina landing stranice ima tri kartice. */
export const LANDING_CARD_COUNT = 3;
