import { DEFAULT_LOCALE, LOCALES, type Locale } from "@shared/constants/locale.const";
import { i18n } from ".";

export const currentLocale = (): Locale =>
  Object.values(LOCALES).find((locale) => locale === i18n.language) ?? DEFAULT_LOCALE;
