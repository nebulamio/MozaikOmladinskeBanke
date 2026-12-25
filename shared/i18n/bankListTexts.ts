import { LOCALES, type Locale } from "../constants/locale.const";

interface BankListTexts {
  title: string;
  lead: string;
  /** Uz naziv banke koja nema opis godine, u opisu stranice za pretraživače i mreže. */
  bankOnPlatform: string;
}

/** Tekstovi javnih stranica banaka koji trebaju i serveru (zaglavlje stranice) i katalozima klijenta. */
export const BANK_LIST_TEXTS: Record<Locale, BankListTexts> = {
  [LOCALES.BS]: {
    title: "Omladinske banke",
    lead: "Mreža omladinskih banaka koje omogućavaju mladima da finansiraju projekte i biznise u svojim zajednicama",
    bankOnPlatform: "Omladinska banka na MOB platformi",
  },
  [LOCALES.EN]: {
    title: "Youth banks",
    lead: "A network of youth banks that enable young people to fund projects and businesses in their communities",
    bankOnPlatform: "Youth bank on the MOB platform",
  },
};
