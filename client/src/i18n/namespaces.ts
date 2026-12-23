/** Jedan katalog po modulu; novi modul dodaje svoj ključ ovdje i fajl u svakom jeziku. */
export const I18N_NAMESPACE = {
  ERRORS: "errors",
} as const;

export type I18nNamespace = (typeof I18N_NAMESPACE)[keyof typeof I18N_NAMESPACE];

/** Katalog za ključeve bez prefiksa. Prelazi na `common` kad taj katalog dođe. */
export const DEFAULT_NAMESPACE = I18N_NAMESPACE.ERRORS;
