import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import { DEFAULT_LOCALE, LOCALES } from "@shared/constants/locale.const";
import { INTERPOLATION_DEFAULTS } from "./interpolationDefaults";
import { DEFAULT_NAMESPACE, I18N_NAMESPACE } from "./namespaces";
import { resources } from "./resources";

function setDocumentLanguage(locale: string): void {
  document.documentElement.lang = locale;
}

i18n.on("languageChanged", setDocumentLanguage);

// Katalozi su u bundleu, pa je init sinhron i prvi render već ima prevode.
void i18n.use(initReactI18next).init({
  resources,
  lng: DEFAULT_LOCALE,
  fallbackLng: DEFAULT_LOCALE,
  supportedLngs: Object.values(LOCALES),
  ns: Object.values(I18N_NAMESPACE),
  defaultNS: DEFAULT_NAMESPACE,
  initAsync: false,
  interpolation: {
    // React sam escapuje tekst.
    escapeValue: false,
    defaultVariables: INTERPOLATION_DEFAULTS,
  },
});

export { i18n };
