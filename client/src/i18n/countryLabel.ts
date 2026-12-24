import { countryName, sortedCountryCodes } from "@shared/i18n/countryNames";
import { currentLocale } from "./currentLocale";

/** Naziv zemlje na jeziku aplikacije. */
export const countryLabel = (code: string): string => countryName(code, currentLocale());

/** Sve zemlje po abecedi, za padajući izbor. */
export const countryOptions = () => sortedCountryCodes(currentLocale()).map((code) => ({ value: code, label: countryLabel(code) }));
