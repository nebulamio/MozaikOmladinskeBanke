import { LOCALES, type Locale } from "../constants/locale.const";

/** Tekstovi javne liste poziva koji trebaju i serveru (zaglavlje stranice) i katalozima klijenta. */
export const CALL_LIST_TEXTS: Record<Locale, { title: string; lead: string }> = {
  [LOCALES.BS]: {
    title: "Pozivi",
    lead: "Tvoje ideje zaslužuju podršku! Pregledaj pozive i prijavi se za finansiranje.",
  },
  [LOCALES.EN]: {
    title: "Calls",
    lead: "Your ideas deserve support! Browse the calls and apply for funding.",
  },
};
