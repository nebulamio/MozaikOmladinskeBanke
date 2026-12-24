import { DEFAULT_LOCALE, LOCALES, type Locale } from "@shared/constants/locale.const";
import { countryName, sortedCountryCodes } from "@shared/i18n/countryNames";
import { i18n } from ".";

const currentLocale = (): Locale => (i18n.language === LOCALES.EN ? LOCALES.EN : DEFAULT_LOCALE);

/** Naziv zemlje na jeziku aplikacije. */
export const countryLabel = (code: string): string => countryName(code, currentLocale());

/** Sve zemlje po abecedi, za padajući izbor. */
export const countryOptions = () => sortedCountryCodes(currentLocale()).map((code) => ({ value: code, label: countryLabel(code) }));
