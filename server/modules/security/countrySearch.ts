import { DEFAULT_LOCALE, LOCALES } from "@shared/constants/locale.const";
import { COUNTRY_CODES, countryName, sortedCountryCodes } from "@shared/i18n/countryNames";
import { foldText } from "@shared/text/foldText";

/** U bazi je samo kod, pa se naziv traži ovdje; naziv može biti na bilo kojem jeziku aplikacije. */
export function findCountryCodes(text: string): string[] {
  const searched = foldText(text);
  const namesOf = (code: string) => [code, ...Object.values(LOCALES).map((locale) => countryName(code, locale))];
  return COUNTRY_CODES.filter((code) => namesOf(code).some((name) => foldText(name).includes(searched)));
}

/** Redoslijed liste zemalja: po nazivu, ne po kodu. */
export const COUNTRY_CODES_BY_NAME: readonly string[] = sortedCountryCodes(DEFAULT_LOCALE);
