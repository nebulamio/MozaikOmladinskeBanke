import { DEFAULT_LOCALE, LOCALES } from "@shared/constants/locale.const";
import { COUNTRY_CODES, countryName, sortedCountryCodes } from "@shared/i18n/countryNames";

/** Bez razlike u velikim slovima i kvačicama; „đ“ nema rastavljen oblik, pa se mijenja posebno. */
const fold = (text: string) => text.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replaceAll("đ", "d");

/** U bazi je samo kod, pa se naziv traži ovdje; naziv može biti na bilo kojem jeziku aplikacije. */
export function findCountryCodes(text: string): string[] {
  const searched = fold(text);
  const namesOf = (code: string) => [code, ...Object.values(LOCALES).map((locale) => countryName(code, locale))];
  return COUNTRY_CODES.filter((code) => namesOf(code).some((name) => fold(name).includes(searched)));
}

/** Redoslijed liste zemalja: po nazivu, ne po kodu. */
export const COUNTRY_CODES_BY_NAME: readonly string[] = sortedCountryCodes(DEFAULT_LOCALE);
