/** Jezici koje aplikacija podržava. Jedini izvor za FE kataloge i email šablone. */
export const LOCALES = {
  BS: "bs",
  EN: "en",
} as const;

export type Locale = (typeof LOCALES)[keyof typeof LOCALES];

export const DEFAULT_LOCALE: Locale = LOCALES.BS;
