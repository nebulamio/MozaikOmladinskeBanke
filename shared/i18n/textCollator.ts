import { LOCALES, type Locale } from "../constants/locale.const";

/** Chromium nema bosanski poredak (`bs`), pa se za njega uzima hrvatski, koji ima istu abecedu. */
const COLLATOR_LOCALES: Record<Locale, string[]> = {
  [LOCALES.BS]: [LOCALES.BS, "hr"],
  [LOCALES.EN]: [LOCALES.EN],
};

/** Abecedni redoslijed jezika: „Čajniče“ je iza „Cazin“, a „Ljubinje“ iza „Lopare“. */
export const textCollator = (locale: Locale): Intl.Collator => new Intl.Collator(COLLATOR_LOCALES[locale]);
