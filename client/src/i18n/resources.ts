import { LOCALES, type Locale } from "@shared/constants/locale.const";
import { auth as bsAuth } from "./locales/bs/auth";
import { common as bsCommon } from "./locales/bs/common";
import { errors as bsErrors } from "./locales/bs/errors";
import { legal as bsLegal } from "./locales/bs/legal";
import { auth as enAuth } from "./locales/en/auth";
import { common as enCommon } from "./locales/en/common";
import { errors as enErrors } from "./locales/en/errors";
import { legal as enLegal } from "./locales/en/legal";
import { I18N_NAMESPACE, type I18nNamespace } from "./namespaces";

// `satisfies` traži katalog za svaki modul iz I18N_NAMESPACE.
const bs = {
  [I18N_NAMESPACE.COMMON]: bsCommon,
  [I18N_NAMESPACE.ERRORS]: bsErrors,
  [I18N_NAMESPACE.AUTH]: bsAuth,
  [I18N_NAMESPACE.LEGAL]: bsLegal,
} satisfies Record<I18nNamespace, object>;

/** Oblik izvornog kataloga; iz njega i18next izvodi tipove ključeva. */
export type Resources = typeof bs;

// Tip traži katalog za svaki jezik iz LOCALES, s istim modulima kao `bs`.
export const resources: Record<Locale, Resources> = {
  [LOCALES.BS]: bs,
  [LOCALES.EN]: {
    [I18N_NAMESPACE.COMMON]: enCommon,
    [I18N_NAMESPACE.ERRORS]: enErrors,
    [I18N_NAMESPACE.AUTH]: enAuth,
    [I18N_NAMESPACE.LEGAL]: enLegal,
  },
};
