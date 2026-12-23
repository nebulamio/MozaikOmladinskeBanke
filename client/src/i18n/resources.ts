import { LOCALES, type Locale } from "@shared/constants/locale.const";
import { errors as bsErrors } from "./locales/bs/errors";
import { errors as enErrors } from "./locales/en/errors";
import { I18N_NAMESPACE, type I18nNamespace } from "./namespaces";

// `satisfies` traži katalog za svaki modul iz I18N_NAMESPACE.
const bs = {
  [I18N_NAMESPACE.ERRORS]: bsErrors,
} satisfies Record<I18nNamespace, Record<string, string>>;

/** Oblik izvornog kataloga; iz njega i18next izvodi tipove ključeva. */
export type Resources = typeof bs;

// Tip traži katalog za svaki jezik iz LOCALES, s istim modulima kao `bs`.
export const resources: Record<Locale, Resources> = {
  [LOCALES.BS]: bs,
  [LOCALES.EN]: {
    [I18N_NAMESPACE.ERRORS]: enErrors,
  },
};
