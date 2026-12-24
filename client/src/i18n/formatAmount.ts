import { LOCALES } from "@shared/constants/locale.const";
import { i18n } from ".";
import { currentLocale } from "./currentLocale";

const TWO_DECIMALS = { minimumFractionDigits: 2, maximumFractionDigits: 2 } as const;
// Chrome nema bosanski u `Intl`; njemački ima isti zapis, „1.500,50“.
const FORMATS = {
  [LOCALES.BS]: { amount: new Intl.NumberFormat("de", TWO_DECIMALS), count: new Intl.NumberFormat("de") },
  [LOCALES.EN]: { amount: new Intl.NumberFormat("en", TWO_DECIMALS), count: new Intl.NumberFormat("en") },
} as const;
const currentFormats = () => FORMATS[currentLocale()];

/** Iznos s valutom, npr. „1.500,50 KM“. */
export function formatAmount(amount: number): string {
  return i18n.t("format.amount", { amount: currentFormats().amount.format(amount) });
}

/** Iznos bez decimala, za brojke na javnim stranicama, npr. „35.000 KM“. */
export function formatWholeAmount(amount: number): string {
  return i18n.t("format.amount", { amount: currentFormats().count.format(Math.round(amount)) });
}

/** Cijeli broj s razdvojenim hiljadama, npr. „65.536“. */
export function formatCount(count: number): string {
  return currentFormats().count.format(count);
}
