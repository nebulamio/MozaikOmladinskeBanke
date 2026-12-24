import { LOCALES } from "@shared/constants/locale.const";
import { i18n } from ".";

const TWO_DECIMALS = { minimumFractionDigits: 2, maximumFractionDigits: 2 } as const;
// Chrome nema bosanski u `Intl`; njemački ima isti zapis, „1.500,50“.
const BOSNIAN = new Intl.NumberFormat("de", TWO_DECIMALS);
const ENGLISH = new Intl.NumberFormat("en", TWO_DECIMALS);

/** Iznos s valutom, npr. „1.500,50 KM“. */
export function formatAmount(amount: number): string {
  const format = i18n.language === LOCALES.EN ? ENGLISH : BOSNIAN;
  return i18n.t("format.amount", { amount: format.format(amount) });
}
